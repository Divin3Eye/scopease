import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/supabase";
import { jsonBody, optionalText } from "@/lib/validation";
import { audit, currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";
import { secureMutation } from "@/lib/security";

// POST /api/changes/[id]/decision { token, decision: Approved|Declined, decline_note? }
// Approved -> timestamped billable item + saved approval record. Declined -> back to Draft Quote.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
 try {
  const blocked = secureMutation(req, "changes:decision", 30);
  if (blocked) return blocked;
  const { id } = await params;
  const body = await jsonBody(req); const { token, decision } = body;
  const decline_note = optionalText(body.decline_note, "Decline note", 2000) ?? "";
  if (typeof token !== "string") return NextResponse.json({ error: "Invalid approval link." }, { status: 400 });
  const user = await currentUser();
  if (!user || !user.email_confirmed_at) return NextResponse.json({ error: "Sign in and verify your email before deciding." }, { status: 401 });
  const invite = await entitledInvite(token);
  if (!invite || invite.change_request_id !== id || !sameEmail(user.email, invite.intended_email)) return NextResponse.json({ error: "This invitation is invalid or not assigned to this account." }, { status: 403 });
  if (decision !== "Approved" && decision !== "Declined")
    return NextResponse.json({ error: "Decision must be Approved or Declined" }, { status: 400 });
  if (decision === "Declined" && !decline_note)
    return NextResponse.json({ error: "A decline note is required." }, { status: 400 });

  const sb = supabaseAdmin();
  const { data: c, error: loadError } = await sb.from("change_requests").select("project_id, title, description, extra_cost_usd, extra_days").eq("id", id).single();
  if (loadError || !c) return NextResponse.json({ error: "Change request not found." }, { status: 404 });

  const now = new Date().toISOString();
  const snapshotText = `CHANGE APPROVED\nApproved at: ${now}\nTitle: ${c.title}\nDescription: ${c.description}\nExtra cost: $${c.extra_cost_usd} USD\nExtra time: ${c.extra_days} days`;
  const { error } = await sb.rpc("decide_change", { p_change_id: id, p_token: token, p_decision: decision, p_decline_note: decline_note, p_decided_at: now, p_snapshot_text: snapshotText });
  const response = rpcError(error); if (response) return response;
  await audit(decision === "Approved" ? "approved" : "rejected", invite, user.id, { decision });
  return NextResponse.json(decision === "Approved" ? { decided_at: now, message: "Change approved and saved." } : { decided_at: now, message: "Declined — your freelancer can re-quote it." });
 } catch (error) { return apiError(error); }
}
