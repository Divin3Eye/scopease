import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";

export const INVITE_TTL_MS = 15 * 60 * 1000;

export function newInviteToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: createHash("sha256").update(token).digest("hex") };
}

export function hashInviteToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function currentUser() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  return user;
}

export async function entitledInvite(token: string) {
  const hash = hashInviteToken(token);
  const admin = supabaseAdmin();
  const { data, error } = await admin.from("approval_invitations").select("*").eq("token_hash", hash).maybeSingle();
  if (error || !data || data.revoked_at || data.used_at || new Date(data.expires_at) <= new Date()) return null;
  return data;
}

export function sameEmail(a: string | null | undefined, b: string) {
  return Boolean(a && a.trim().toLowerCase() === b.trim().toLowerCase());
}

type Invitation = { id: string; project_id: string | null; change_request_id: string | null; scope_version: string; change_order_version: string | null };
export async function audit(event_type: string, invitation: Invitation, actor_user_id: string | null, details: Record<string, unknown> = {}) {
  await supabaseAdmin().from("approval_audit_log").insert({
    invitation_id: invitation.id, project_id: invitation.project_id, change_request_id: invitation.change_request_id,
    actor_user_id, event_type, scope_version: invitation.scope_version,
    change_order_version: invitation.change_order_version, details,
  });
}
