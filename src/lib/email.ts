type EmailInput = { to: string; subject: string; text: string; ctaUrl?: string; ctaLabel?: string };
type EmailResult =
  | { sent: true; configured: true }
  | { sent: false; configured: false; error: "missing_config" }
  | { sent: false; configured: true; error: string };

export function invoiceReminderCopy(appUrl: string, invoiceNumber: string, total: number) {
  return `This is a calm reminder for invoice ${invoiceNumber} (${total.toFixed(2)} INR).\n\nYou can review the invoice here:\n${appUrl}\n\nScopease keeps the approval and invoice trail in one place so both sides can see what was agreed.`;
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function renderHtmlEmail(input: EmailInput) {
  const paragraphs = input.text
    .split(/\n{2,}/)
    .map((paragraph) => `<p style="margin:0 0 16px;color:#4d5650;font-size:15px;line-height:1.65;">${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`)
    .join("");
  const cta = input.ctaUrl
    ? `<a href="${escapeHtml(input.ctaUrl)}" style="display:inline-block;margin-top:4px;border-radius:14px;background:#315cff;color:#fff;padding:12px 18px;text-decoration:none;font-weight:700;">${escapeHtml(input.ctaLabel ?? "Open in Scopease")}</a>`
    : "";
  return `<!doctype html>
<html>
  <body style="margin:0;background:#f4f0e8;padding:32px;font-family:Inter,Arial,sans-serif;">
    <main style="max-width:560px;margin:0 auto;border:1px solid rgba(23,34,29,.10);border-radius:24px;background:#fbf8f2;padding:28px;">
      <p style="margin:0 0 18px;color:#17221d;font-size:18px;font-weight:800;">Scopease</p>
      <h1 style="margin:0 0 18px;color:#17221d;font-size:24px;line-height:1.2;">${escapeHtml(input.subject)}</h1>
      ${paragraphs}
      ${cta}
      <p style="margin:24px 0 0;border-top:1px solid rgba(23,34,29,.10);padding-top:16px;color:#81877f;font-size:12px;line-height:1.5;">Scopease records scope, approvals, changes, invoices, and payment status. It does not replace a contract or escrow service.</p>
    </main>
  </body>
</html>`;
}

export async function sendEmail(input: EmailInput): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return { sent: false, configured: false, error: "missing_config" };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: input.to, subject: input.subject, text: input.text, html: renderHtmlEmail(input) }),
    });
    if (response.ok) return { sent: true, configured: true };

    const body = await response.text();
    const error = `Resend rejected the email with status ${response.status}: ${body.slice(0, 500)}`;
    console.warn(error);
    return { sent: false, configured: true, error };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email delivery error";
    console.warn(`Resend email delivery failed: ${message}`);
    return { sent: false, configured: true, error: message };
  }
}
