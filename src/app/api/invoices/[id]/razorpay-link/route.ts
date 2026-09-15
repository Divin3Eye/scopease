import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { persistentRateLimit } from "@/lib/abuse-protection";
import { createRazorpayPaymentLink } from "@/lib/razorpay";
import { supabaseServer } from "@/lib/supabase";
import { secureMutation } from "@/lib/security";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const blocked = secureMutation(req, "invoices:razorpay-link", 20);
    if (blocked) return blocked;
    const { id } = await params;
    const sb = await supabaseServer();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
    const limited = await persistentRateLimit({ action: "invoices:razorpay-link:user", identifier: user.id, limit: 10, windowMinutes: 60 });
    if (limited) return limited;

    const { data: invoice } = await sb
      .from("invoices")
      .select("id, number, total_usd, status, razorpay_link, project_id")
      .eq("id", id)
      .single();
    if (!invoice) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    if (invoice.status === "Paid") return NextResponse.json({ error: "This invoice is already paid." }, { status: 400 });
    if (invoice.razorpay_link) {
      return NextResponse.json({ message: "Razorpay payment link is ready.", url: invoice.razorpay_link });
    }

    const { data: project } = await sb
      .from("projects")
      .select("id, owner_id, client_name, client_email")
      .eq("id", invoice.project_id)
      .eq("owner_id", user.id)
      .single();
    if (!project) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });

    const link = await createRazorpayPaymentLink({
      referenceId: invoice.id,
      amount: Number(invoice.total_usd),
      customer: { name: project.client_name, email: project.client_email },
      description: `Scopease invoice ${invoice.number}`,
      callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL}/invoices/${invoice.id}`,
      notes: {
        kind: "invoice",
        invoice_id: invoice.id,
        invoice_number: invoice.number,
      },
    });

    const { error } = await sb.from("invoices").update({ razorpay_link: link.short_url }).eq("id", invoice.id);
    if (error) throw error;
    return NextResponse.json({ message: "Razorpay payment link created.", url: link.short_url });
  } catch (error) {
    return apiError(error);
  }
}
