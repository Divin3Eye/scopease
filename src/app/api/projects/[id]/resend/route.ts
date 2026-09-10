import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { audit, newInviteToken } from "@/lib/approval-security";

// POST /api/projects/[id]/resend — rotate token (fresh 14 days) = one-click nudge
// Phase 1: returns fresh link + pre-filled WhatsApp/email text. Phase 2: Resend email via API.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: p } = await sb.from("projects").select("*").eq("id", id).eq("owner_id", user.id).single();
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { token, hash } = newInviteToken();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  const { data: invite, error } = await sb.from("approval_invitations").insert({
    project_id: id, intended_email: p.client_email, token_hash: hash,
    scope_version: `${p.scope_text}:${p.base_price_usd}:${p.revisions_included}`,
    expires_at: expiresAt.toISOString(),
  }).select("id, project_id, change_request_id, scope_version, change_order_version, expires_at").single();
  if (error || !invite) return NextResponse.json({ error: "Unable to create a fresh invitation." }, { status: 400 });
  await sb.from("projects").update({ status: "Awaiting Approval" }).eq("id", id);
  await audit("invite_created", invite, user.id);
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/a/${token}`;
  const emailSubject = `Please approve your project scope — ${p.client_name}`;
  const emailBody = `Hi ${p.client_name},\n\nI’ve sent your project scope for review: ${url}\n\nPlease sign in or create your client account, verify your email, and then approve the scope. Anything after approval will be quoted separately.\n\nThanks!`;
  let emailSent = false;
  if (process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL, to: [p.client_email], subject: emailSubject, text: emailBody }),
    });
    emailSent = emailResponse.ok;
  }
  return NextResponse.json({
    message: emailSent ? "Nudge emailed — the client must sign in and verify their email before acting." : "Nudge ready — send the prepared message below. Set RESEND_API_KEY and RESEND_FROM_EMAIL to send automatically.",
    url,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`Hi ${p.client_name}! Quick nudge — I’ve sent your project scope for review. Please sign in or create your client account, verify your email, and approve it here: ${url}`)}`,
    email_subject: emailSubject,
    email_body: emailBody,
  });
}
