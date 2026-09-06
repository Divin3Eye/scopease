import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";

// POST /api/changes/[id]/decision { token, decision: Approved|Declined, decline_note? }
// Approved → timestamped billable item + frozen snapshot. Declined → back to Draft Quote.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { token, decision, decline_note } = await req.json();
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "change" || payload.changeId !== id)
    return NextResponse.json({ error: "Invalid or expired link." }, { status: 400 });
  if (decision !== "Approved" && decision !== "Declined")
    return NextResponse.json({ error: "Decision must be Approved or Declined" }, { status: 400 });
  if (decision === "Declined" && !decline_note)
    return NextResponse.json({ error: "A decline note is required." }, { status: 400 });

  const sb = supabaseAdmin();
  const { data: c } = await sb.from("change_requests").select("*").eq("id", id).single();
  if (!c || c.approval_token !== token) return NextResponse.json({ error: "Link replaced — use the latest one." }, { status: 400 });

  const now = new Date().toISOString();
  if (decision === "Approved") {
    await sb.from("change_requests").update({ status: "Approved", decided_at: now, decline_note: null }).eq("id", id);
    const snapshotText = `CHANGE APPROVED ${now}\n${c.title}\n${c.description}\nExtra: $${c.extra_cost_usd} USD, +${c.extra_days} days`;
    const { data: snap } = await sb.from("approval_snapshots").insert({
      project_id: c.project_id, change_request_id: id, kind: "change",
      snapshot_text: snapshotText,
      amount_usd: c.extra_cost_usd,
    }).select("id").single();
    if (snap) {
      try {
        const path = `${c.project_id}/change-${snap.id}.txt`;
        const { error: upErr } = await sb.storage.from("snapshots").upload(path, snapshotText, { contentType: "text/plain", upsert: true });
        if (!upErr) await sb.from("approval_snapshots").update({ storage_path: path }).eq("id", snap.id);
      } catch { /* bucket missing → DB row remains the frozen record */ }
    }
    return NextResponse.json({ decided_at: now });
  }
  await sb.from("change_requests").update({ status: "Draft Quote", decline_note, decided_at: now }).eq("id", id);
  return NextResponse.json({ message: "Declined — back to Draft Quote for re-quote." });
}
