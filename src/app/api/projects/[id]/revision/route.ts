import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { secureMutation } from "@/lib/security";

// POST /api/projects/[id]/revision — bump revisions_used; exceeding auto-suggests change order (UI banner)
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = secureMutation(req, "projects:revision", 30);
  if (blocked) return blocked;
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: p } = await sb.from("projects").select("*").eq("id", id).eq("owner_id", user.id).single();
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const used = (p.revisions_used ?? 0) + 1;
  await sb.from("projects").update({ revisions_used: used }).eq("id", id);
  return NextResponse.json({
    message: used > p.revisions_included
      ? `Revision ${used}/${p.revisions_included} — over limit, log a change order.`
      : `Revision ${used}/${p.revisions_included} logged.`,
  });
}
