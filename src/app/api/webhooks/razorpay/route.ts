import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { supabaseAdmin } from "@/lib/supabase";

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment_link?: {
      entity?: {
        notes?: {
          kind?: string;
          invoice_id?: string;
          user_id?: string;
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

  const notes = event.payload?.payment_link?.entity?.notes;
  const sb = supabaseAdmin();
  if (notes?.kind === "pro_upgrade") {
    if (!notes.user_id) return NextResponse.json({ error: "Missing user id" }, { status: 400 });
    await sb.from("profiles").update({ plan: "pro" }).eq("id", notes.user_id);
    return NextResponse.json({ received: true });
  }

  const invoiceId = notes?.invoice_id;
  if (!invoiceId) return NextResponse.json({ error: "Missing invoice id" }, { status: 400 });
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
