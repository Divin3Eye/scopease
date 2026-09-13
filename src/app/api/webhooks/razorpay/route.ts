import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { supabaseAdmin } from "@/lib/supabase";

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment_link?: {
      entity?: {
        notes?: {
          invoice_id?: string;
        };
      };
    };
    payment?: {
      entity?: {
        id?: string;
        email?: string;
      };
    };
  };
};

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  if (!verifyRazorpayWebhookSignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body) as RazorpayWebhookPayload;
  if (event.event !== "payment_link.paid") return NextResponse.json({ received: true });

  const invoiceId = event.payload?.payment_link?.entity?.notes?.invoice_id;
  if (!invoiceId) return NextResponse.json({ error: "Missing invoice id" }, { status: 400 });

  const sb = supabaseAdmin();
  const paidBy = event.payload?.payment?.entity?.email ?? event.payload?.payment?.entity?.id ?? "Razorpay";
  const paidAt = new Date().toISOString();
  const { data: invoice, error: invoiceError } = await sb
    .from("invoices")
    .update({ status: "Paid", paid_at: paidAt, paid_by: paidBy })
    .eq("id", invoiceId)
    .eq("status", "Unpaid")
    .select("project_id")
    .single();

  if (invoiceError) return NextResponse.json({ received: true });

  const { count } = await sb
    .from("invoices")
    .select("id", { count: "exact", head: true })
    .eq("project_id", invoice.project_id)
    .eq("status", "Unpaid");
  if (count === 0) {
    await sb.from("projects").update({ status: "Completed", updated_at: paidAt }).eq("id", invoice.project_id);
  }

  return NextResponse.json({ received: true });
}
