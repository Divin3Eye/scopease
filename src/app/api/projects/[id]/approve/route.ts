import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";

// POST /api/projects/[id]/approve { token } — public, client side, timestamp + frozen snapshot
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { token } = await req.json();
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "scope" || payload.projectId !== id)
    return NextResponse.json({ error: "Invalid or expired link (14 days). Ask for a fresh link." }, { status: 400 });

  const sb = supabaseAdmin();
  const { data: p } = await sb.from("projects").select("*").eq("id", id).single();
  if (!p || p.scope_token !== token) return NextResponse.json({ error: "Link replaced — use the latest one." }, { status: 400 });
  if (p.scope_approved_at) return NextResponse.json({ error: "Already approved." }, { status: 400 });

  const now = new Date().toISOString();
  const snapshotText = `SCOPE APPROVED ${now}\nClient: ${p.client_name}\nPrice: $${p.base_price_usd} USD\nRevisions: ${p.revisions_included}\n\n${p.scope_text}\n\nNote: anything after this approval will be quoted separately.`;
  // Frozen immutable snapshot (text row always; file in `snapshots` bucket when Storage is configured)
  const { data: snap } = await sb.from("approval_snapshots").insert({
    project_id: id, kind: "scope",
    snapshot_text: snapshotText,
    amount_usd: p.base_price_usd,
  }).select("id").single();
  if (snap) {
    try {
      const path = `${id}/scope-${snap.id}.txt`;
      const { error: upErr } = await sb.storage.from("snapshots").upload(path, snapshotText, { contentType: "text/plain", upsert: true });
      if (!upErr) await sb.from("approval_snapshots").update({ storage_path: path }).eq("id", snap.id);
    } catch { /* bucket missing → DB row remains the frozen record */ }
  }
  await sb.from("projects").update({ scope_approved_at: now, status: "Active" }).eq("id", id);
  return NextResponse.json({ approved_at: now });
}
