import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/supabase";
import { jsonBody } from "@/lib/validation";
import { audit, currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";
import { secureMutation } from "@/lib/security";

// POST /api/projects/[id]/approve { token } — public, client side, timestamp + frozen snapshot
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
 try {
  const blocked = secureMutation(req, "projects:approve", 30);
  if (blocked) return blocked;
  const { id } = await params;
  const { token } = await jsonBody(req);
  if (typeof token !== "string") return NextResponse.json({ error: "Invalid approval link." }, { status: 400 });
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in with the invited client account before approving." }, { status: 401 });
  if (!user.email_confirmed_at) return NextResponse.json({ error: "Verify your email before approving." }, { status: 403 });
  const invite = await entitledInvite(token);
  if (!invite || invite.project_id !== id || !sameEmail(user.email, invite.intended_email))
    return NextResponse.json({ error: "This invitation is invalid, expired, revoked, or not assigned to this account." }, { status: 403 });

  const sb = supabaseAdmin();
  const { data: p, error: loadError } = await sb.from("projects").select("client_name, base_price_usd, revisions_included, scope_text").eq("id", id).single();
  if (loadError || !p) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const now = new Date().toISOString();
  const snapshotText = `SCOPE APPROVED\nApproved at: ${now}\nClient: ${p.client_name}\nPrice: $${p.base_price_usd} USD\nRevisions: ${p.revisions_included}\n\n${p.scope_text}\n\nAnything after this approval must be quoted separately.`;
  const { error } = await sb.rpc("approve_verified_scope", { p_invitation_id: invite.id, p_actor: user.id, p_approved_at: now, p_snapshot_text: snapshotText });
  const response = rpcError(error); if (response) return response;
  await audit("approved", invite, user.id);
  return NextResponse.json({ approved_at: now, message: "Scope approved and saved in Scopease." });
 } catch (error) { return apiError(error); }
}
