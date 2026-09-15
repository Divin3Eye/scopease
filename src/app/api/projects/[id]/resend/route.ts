import { NextResponse } from "next/server";
import { persistentRateLimit } from "@/lib/abuse-protection";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { audit, inviteExpiryDays, newInviteToken } from "@/lib/approval-security";
import { sendEmail } from "@/lib/email";
import { secureMutation } from "@/lib/security";
import { findOwnedProject } from "@/lib/project-repository";
import { publicAppUrl } from "@/lib/config";

// POST /api/projects/[id]/resend — rotate token and send a fresh nudge.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = secureMutation(req, "projects:resend", 10);
  if (blocked) return blocked;
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: p } = await findOwnedProject(
    sb,
    id,
    user.id,
    "id, client_name, client_email, scope_text, base_price_usd, revisions_included"
  );
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const limitedByProject = await persistentRateLimit({ action: "projects:resend:project", identifier: `${user.id}:${id}`, limit: 5, windowMinutes: 60 });
  if (limitedByProject) return limitedByProject;
  const limitedByClient = await persistentRateLimit({ action: "projects:resend:client-email", identifier: p.client_email, limit: 8, windowMinutes: 24 * 60 });
  if (limitedByClient) return limitedByClient;

  const body = await req.json().catch(() => ({}));
  const days = inviteExpiryDays(body.expires_in_days);
  const { token, hash } = newInviteToken();
  const expiresAt = new Date(Date.now() + days * 24 * 3600 * 1000);
  const admin = supabaseAdmin();
  const { data: invite, error } = await admin.from("approval_invitations").insert({
    project_id: id, intended_email: p.client_email, token_hash: hash,
    scope_version: `${p.scope_text}:${p.base_price_usd}:${p.revisions_included}`,
    expires_at: expiresAt.toISOString(),
  }).select("id, project_id, change_request_id, scope_version, change_order_version, expires_at").single();
  if (error || !invite) return NextResponse.json({ error: "Unable to create a fresh invitation." }, { status: 400 });
  await sb.from("projects").update({ status: "Awaiting Approval" }).eq("id", id);
  await audit("invite_created", invite, user.id);
  const url = publicAppUrl(`/a/${token}`);
  const emailSubject = "Reminder: your project scope is waiting for approval";
  const emailBody = `Hi ${p.client_name},

Your project scope is ready for review in Scopease.

Review the scope here:
${url}

This link expires in ${days} day${days === 1 ? "" : "s"}. For security, please use this same email address when you sign in or create your client account. Once you approve the scope, anything new after that should be quoted separately.

If you were not expecting this project, you can ignore this email and ask the freelancer for a fresh link.`;
  const { sent: emailSent } = await sendEmail({ to: p.client_email, subject: emailSubject, text: emailBody, ctaUrl: url, ctaLabel: "Review scope" });
  return NextResponse.json({
    message: emailSent ? `Nudge emailed. The link expires in ${days} day${days === 1 ? "" : "s"}.` : "Nudge ready — send the prepared message below. Set RESEND_API_KEY and RESEND_FROM_EMAIL to send automatically.",
    url,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`Hi ${p.client_name}, your project scope is ready for review in Scopease. Please use this email address to sign in or create your client account, then review it here: ${url}`)}`,
    email_subject: emailSubject,
    email_body: emailBody,
  });
}
