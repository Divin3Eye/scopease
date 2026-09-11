import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { audit, newInviteToken } from "@/lib/approval-security";
import { sendEmail } from "@/lib/email";

// POST /api/projects/[id]/approve-link — (re)generate 14-day signed approval link
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const { data: project } = await sb.from("projects").select("client_email, scope_text, base_price_usd, revisions_included").eq("id", id).eq("owner_id", user.id).single();
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
  const { token, hash } = newInviteToken();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  const admin = supabaseAdmin();
  const { data: invite, error } = await admin.from("approval_invitations").insert({
    project_id: id, intended_email: project.client_email, token_hash: hash,
    scope_version: `${project.scope_text}:${project.base_price_usd}:${project.revisions_included}`,
    expires_at: expiresAt.toISOString(),
  }).select("id, project_id, change_request_id, scope_version, change_order_version, expires_at").single();
  if (error || !invite) return NextResponse.json({ error: error?.message ?? "Unable to create invitation." }, { status: 400 });
  const update = await sb.from("projects").update({ status: "Awaiting Approval" }).eq("id", id).eq("owner_id", user.id);
  if (update.error) return NextResponse.json({ error: update.error.message }, { status: 400 });
  await audit("invite_created", invite, user.id);
  await sendEmail({ to: project.client_email, subject: "Please review your project scope", text: `Please review your project scope: ${process.env.NEXT_PUBLIC_APP_URL}/a/${token}\n\nSign in or create your client account, verify your email, and approve the scope.` });
  return NextResponse.json({
    message: "Approval invitation ready — the client must sign in and verify their email.",
    url: `${process.env.NEXT_PUBLIC_APP_URL}/a/${token}`,
  });
}
