import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { signToken } from "@/lib/tokens";

// POST /api/projects/[id]/resend — rotate token (fresh 14 days) = one-click nudge
// Phase 1: returns fresh link + pre-filled WhatsApp/email text. Phase 2: Resend email via API.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: p } = await sb.from("projects").select("*").eq("id", id).eq("owner_id", user.id).single();
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { token, expiresAt } = signToken({ kind: "scope", projectId: id });
  await sb.from("projects").update({
    scope_token: token, scope_token_expires_at: expiresAt.toISOString(), status: "Awaiting Approval",
  }).eq("id", id);
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/a/${token}`;
  return NextResponse.json({
    message: `Nudge ready — send to ${p.client_email} (email sending via Resend lands in Phase 2).`,
    url,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`Hi ${p.client_name}! Quick nudge — please approve your project scope here: ${url}`)}`,
    email_subject: `Please approve your project scope — ${p.client_name}`,
    email_body: `Hi ${p.client_name},\n\nPlease review and approve your project scope (${url}). It takes one click, no login needed. Anything after approval will be quoted separately.\n\nThanks!`,
  });
}
