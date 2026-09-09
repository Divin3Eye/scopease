const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class ValidationError extends Error {}

export function requiredText(value: unknown, label: string, max = 5000) {
  if (typeof value !== "string") throw new ValidationError(`${label} is required.`);
  const text = value.trim();
  if (!text) throw new ValidationError(`${label} is required.`);
  if (text.length > max) throw new ValidationError(`${label} must be ${max} characters or fewer.`);
  return text;
}

export function optionalText(value: unknown, label: string, max = 10000) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") throw new ValidationError(`${label} must be text.`);
  const text = value.trim();
  if (text.length > max) throw new ValidationError(`${label} must be ${max} characters or fewer.`);
  return text;
}

export function email(value: unknown) {
  const result = requiredText(value, "Client email", 320).toLowerCase();
  if (!EMAIL.test(result)) throw new ValidationError("Enter a valid client email.");
  return result;
}

export function money(value: unknown, label: string) {
  const amount = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isFinite(amount) || amount < 0 || amount > 9999999999.99)
    throw new ValidationError(`${label} must be a valid non-negative USD amount.`);
  return Math.round(amount * 100) / 100;
}

export function nonNegativeInteger(value: unknown, label: string, max = 100000) {
  const number = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isInteger(number) || number < 0 || number > max)
    throw new ValidationError(`${label} must be a non-negative whole number.`);
  return number;
}

export function tax(value: unknown) {
  const result = money(value, "Tax percentage");
  if (result > 100) throw new ValidationError("Tax percentage must be between 0 and 100.");
  return result;
}

export async function jsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value as Record<string, unknown>;
  } catch {
    throw new ValidationError("Request body must be valid JSON.");
  }
}

export function databaseMessage(message: string) {
  const code = message.replace(/^.*?:\s*/, "");
  const messages: Record<string, string> = {
    NOT_FOUND: "Not found.", LINK_REPLACED: "This link was replaced. Ask for the newest link.",
    LINK_EXPIRED: "This link has expired. Ask for a fresh link.", ALREADY_APPROVED: "This scope was already approved.",
    CHANGE_NOT_AWAITING_APPROVAL: "This change has already been decided.", INVALID_DECISION: "A valid decision and decline note are required.",
    PROJECT_NOT_READY: "Approve the original scope before creating a change order.", INVALID_CHANGE: "Enter valid change details.",
    CHANGE_NOT_REQUOTABLE: "Only draft or declined changes can be re-quoted.", INVALID_CLIENT_LINK: "This client link is invalid, expired, or cannot request changes.",
    SCOPE_NOT_APPROVED: "Approve the original scope before creating an invoice.", UNPAID_INVOICE_EXISTS: "Mark the existing invoice paid before creating another.",
    NOTHING_TO_INVOICE: "There are no newly approved items to invoice.", INVALID_TAX: "Tax percentage must be between 0 and 100.",
    INVOICE_NOT_UNPAID: "This invoice has already been marked paid.",
  };
  return messages[code] ?? message;
}
