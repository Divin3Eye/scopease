import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { sendEmail, invoiceReminderCopy } from "@/lib/email";
import { secureMutation } from "@/lib/security";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = secureMutation(req, "invoices:remind", 10);
  if (blocked) return blocked;
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: invoice } = await sb.from("invoices").select("number, total_usd, status, project_id").eq("id", id).single();
  if (!invoice) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  const { data: project } = await sb.from("projects").select("client_email, client_name").eq("id", invoice.project_id).eq("owner_id", user.id).single();
  if (!project) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  if (invoice.status === "Paid") return NextResponse.json({ error: "This invoice is already marked paid." }, { status: 400 });
  const invoiceUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invoices/${id}`;
  const result = await sendEmail({
    to: project.client_email,
    subject: `Payment reminder for ${invoice.number}`,
    text: `Hi ${project.client_name},

${invoiceReminderCopy(invoiceUrl, invoice.number, Number(invoice.total_usd))}

If you already paid, you can reply to the freelancer with the payment reference.`,
    ctaUrl: invoiceUrl,
    ctaLabel: "Review invoice",
  });
  return NextResponse.json({ message: result.sent ? "Payment reminder sent." : "Reminder copy is ready. Configure Resend to send it by email.", email_sent: result.sent });
}
