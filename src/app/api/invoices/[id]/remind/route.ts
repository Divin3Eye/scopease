import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { sendEmail, invoiceReminderCopy } from "@/lib/email";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: invoice } = await sb.from("invoices").select("number, total_usd, status, project_id").eq("id", id).single();
  if (!invoice) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  const { data: project } = await sb.from("projects").select("client_email, client_name").eq("id", invoice.project_id).eq("owner_id", user.id).single();
  if (!project) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  if (invoice.status === "Paid") return NextResponse.json({ error: "This invoice is already marked paid." }, { status: 400 });
  const result = await sendEmail({ to: project.client_email, subject: `Payment reminder for ${invoice.number}`, text: `Hi ${project.client_name},\n\n${invoiceReminderCopy(`${process.env.NEXT_PUBLIC_APP_URL}/invoices/${id}`, invoice.number, Number(invoice.total_usd))}\n\nScopease records payment status but does not guarantee payment.` });
  return NextResponse.json({ message: result.sent ? "Payment reminder sent." : "Reminder copy is ready. Configure Resend to send it by email.", email_sent: result.sent });
}
