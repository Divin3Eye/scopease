import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

// POST /api/invoices/[id]/pay { paid_by } — manual Mark as Paid, logs who + when. Project → Completed.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { paid_by } = await req.json();
  const now = new Date().toISOString();
  const { data: inv } = await sb.from("invoices").select("*, projects!inner(owner_id)").eq("id", id).single();
  if (!inv || inv.projects.owner_id !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await sb.from("invoices").update({ status: "Paid", paid_at: now, paid_by: paid_by ?? user.email }).eq("id", id);
  await sb.from("projects").update({ status: "Completed" }).eq("id", inv.project_id);
  return NextResponse.json({ message: `Marked Paid by ${paid_by ?? user.email} at ${now}.` });
}
