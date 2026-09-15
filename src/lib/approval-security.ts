import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { sendEmail } from "@/lib/email";
import { publicAppUrl } from "@/lib/config";

export const DEFAULT_INVITE_EXPIRY_DAYS = 2;
export const MAX_INVITE_EXPIRY_DAYS = 14;

export function inviteExpiryDays(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_INVITE_EXPIRY_DAYS;
  return Math.min(MAX_INVITE_EXPIRY_DAYS, Math.max(1, Math.round(parsed)));
}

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

type ProjectForInvite = {
  id: string;
  client_name: string;
  client_email: string;
  scope_text: string;
  base_price_usd: number;
  revisions_included: number;
};

export async function createProjectApprovalInvitation(project: ProjectForInvite, actorUserId: string, expiryDays = DEFAULT_INVITE_EXPIRY_DAYS) {
  const { token, hash } = newInviteToken();
  const days = inviteExpiryDays(expiryDays);
  const expiresAt = new Date(Date.now() + days * 24 * 3600 * 1000);
  const scopeVersion = `${project.scope_text}:${project.base_price_usd}:${project.revisions_included}`;
  const admin = supabaseAdmin();
  const { data: invite, error } = await admin
    .from("approval_invitations")
    .insert({
      project_id: project.id,
      intended_email: project.client_email,
      token_hash: hash,
      scope_version: scopeVersion,
      expires_at: expiresAt.toISOString(),
    })
    .select("id, project_id, change_request_id, scope_version, change_order_version, expires_at")
    .single();

  if (error || !invite) throw new Error(error?.message ?? "Unable to create approval invitation.");

  await admin.from("projects").update({ status: "Awaiting Approval" }).eq("id", project.id);
  await audit("invite_created", invite, actorUserId);

  const url = publicAppUrl(`/a/${token}`);
  const emailResult = await sendEmail({
    to: project.client_email,
    subject: "Your project scope is ready for approval",
    text: `Hi ${project.client_name},\n\nA project scope was created for you in Scopease and needs your approval before work continues.\n\nReview the scope here:\n${url}\n\nThis link expires in ${days} day${days === 1 ? "" : "s"}. For security, use this same email address when you sign in or create your client account. If the scope looks correct, approve it. If something feels off, you can leave it alone and ask the freelancer for a fresh link.\n\nIf you were not expecting this project, you can ignore this email.`,
    ctaUrl: url,
    ctaLabel: "Review scope",
  });

  return { url, sent: emailResult.sent, emailConfigured: emailResult.configured, emailError: emailResult.sent ? null : emailResult.error, expiresAt };
}
