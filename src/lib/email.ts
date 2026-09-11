type EmailInput = { to: string; subject: string; text: string };

export function invoiceReminderCopy(appUrl: string, invoiceNumber: string, total: number) {
  return `A gentle payment reminder for invoice ${invoiceNumber} (${total.toFixed(2)} USD).\n\nYou can review the invoice here: ${appUrl}\n\nThank you.`;
}

export async function sendEmail(input: EmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return { sent: false, configured: false };
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, ...input }),
  });
  return { sent: response.ok, configured: true };
}
