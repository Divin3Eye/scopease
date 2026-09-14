import jwt from "jsonwebtoken";

function secret() {
  const value = process.env.APPROVAL_TOKEN_SECRET ?? process.env.APPROVAL_SECRET;
  if (value && value.length >= 32 && value !== "change-me-to-a-long-random-secret") return value;
  if (process.env.NODE_ENV === "production")
    throw new Error("APPROVAL_TOKEN_SECRET must be a random value of at least 32 characters in production.");
  return "local-development-only-secret-do-not-deploy";
}
export const DEFAULT_LINK_EXPIRY_DAYS = 2;
export const MAX_LINK_EXPIRY_DAYS = 14;

export function linkExpiryDays(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_LINK_EXPIRY_DAYS;
  return Math.min(MAX_LINK_EXPIRY_DAYS, Math.max(1, Math.round(parsed)));
}

export type ScopeToken = { kind: "scope"; projectId: string };
export type ChangeToken = { kind: "change"; changeId: string };
export type ApprovalToken = ScopeToken | ChangeToken;

export function signToken(payload: ApprovalToken, expiryDays = DEFAULT_LINK_EXPIRY_DAYS): { token: string; expiresAt: Date } {
  const days = linkExpiryDays(expiryDays);
  const expiresAt = new Date(Date.now() + days * 24 * 3600 * 1000);
  const token = jwt.sign(payload, secret(), { expiresIn: `${days}d`, issuer: "scopease", audience: "approval" });
  return { token, expiresAt };
}

export function verifyToken(token: string): ApprovalToken | null {
  try {
    const decoded = jwt.verify(token, secret(), { issuer: "scopease", audience: "approval" }) as ApprovalToken;
    if (decoded.kind !== "scope" && decoded.kind !== "change") return null;
    return decoded;
  } catch {
    return null; // expired or tampered
  }
}

function appUrl() {
  const value = process.env.NEXT_PUBLIC_APP_URL;
  if (!value) throw new Error("NEXT_PUBLIC_APP_URL is required to create shareable approval links.");
  try { return new URL(value).origin; } catch { throw new Error("NEXT_PUBLIC_APP_URL must be an absolute URL."); }
}

export const approvalLink = (token: string) => `${appUrl()}/a/${token}`;
export const changeLink = (token: string) => `${appUrl()}/c/${token}`;
export const whatsappLink = (to: string, text: string) =>
  `https://wa.me/?text=${encodeURIComponent(text)}`;
