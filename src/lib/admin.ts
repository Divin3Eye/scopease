const FALLBACK_ADMIN_EMAILS = ["darkgaming2218@gmailcom", "darkgaming2218@gmail.com"];

export function adminEmails() {
  const configured = process.env.SCOPEASE_ADMIN_EMAILS;
  const emails = configured ? configured.split(",") : FALLBACK_ADMIN_EMAILS;
  return emails.map((email) => email.trim().toLowerCase()).filter(Boolean);
}

export function isScopeaseAdmin(email: string | null | undefined) {
  return Boolean(email && adminEmails().includes(email.trim().toLowerCase()));
}
