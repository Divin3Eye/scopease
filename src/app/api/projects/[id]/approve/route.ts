import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";
import { jsonBody } from "@/lib/validation";

// POST /api/projects/[id]/approve { token } — public, client side, timestamp + frozen snapshot
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
 try { const { id } = await params;
  const { token } = await jsonBody(req);
  if (typeof token !== "string") return NextResponse.json({ error: "Invalid approval link." }, { status: 400 });
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "scope" || payload.projectId !== id)
    return NextResponse.json({ error: "Invalid or expired link (14 days). Ask for a fresh link." }, { status: 400 });

  const sb = supabaseAdmin();
  const { data: p, error: loadError } = await sb.from("projects").select("client_name, base_price_usd, revisions_included, scope_text").eq("id", id).single();
  if (loadError || !p) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const now = new Date().toISOString();
  const snapshotText = `SCOPE APPROVED\nApproved at: ${now}\nClient: ${p.client_name}\nPrice: $${p.base_price_usd} USD\nRevisions: ${p.revisions_included}\n\n${p.scope_text}\n\nAnything after this approval must be quoted separately.`;
  const { error } = await sb.rpc("approve_scope", { p_project_id: id, p_token: token, p_approved_at: now, p_snapshot_text: snapshotText });
  const response = rpcError(error); if (response) return response;
  return NextResponse.json({ approved_at: now, message: "Scope approved and frozen in Scopease." });
 } catch (error) { return apiError(error); }
}
