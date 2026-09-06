import jwt from "jsonwebtoken";

const SECRET =
  process.env.APPROVAL_TOKEN_SECRET ??
  process.env.APPROVAL_SECRET ?? // accepted alias (see .env.example)
  "dev-only-secret-change-me";
const EXPIRY_DAYS = 14;

export type ScopeToken = { kind: "scope"; projectId: string };
export type ChangeToken = { kind: "change"; changeId: string };
export type ApprovalToken = ScopeToken | ChangeToken;

export function signToken(payload: ApprovalToken): { token: string; expiresAt: Date } {
  const expiresAt = new Date(Date.now() + EXPIRY_DAYS * 24 * 3600 * 1000);
  const token = jwt.sign(payload, SECRET, { expiresIn: `${EXPIRY_DAYS}d` });
  return { token, expiresAt };
}

export function verifyToken(token: string): ApprovalToken | null {
  try {
    const decoded = jwt.verify(token, SECRET) as ApprovalToken;
    if (decoded.kind !== "scope" && decoded.kind !== "change") return null;
    return decoded;
  } catch {
    return null; // expired or tampered
  }
}

export const approvalLink = (token: string) =>
  `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/a/${token}`;
export const changeLink = (token: string) =>
  `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/c/${token}`;
export const whatsappLink = (to: string, text: string) =>
  `https://wa.me/?text=${encodeURIComponent(text)}`;
