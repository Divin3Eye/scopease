import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { secureMutation } from "@/lib/security";

// POST /api/projects/[id]/archive — soft-delete into trash and frees the Starter slot.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = secureMutation(req, "projects:archive", 20);
  if (blocked) return blocked;
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { error } = await sb.from("projects").update({ archived: true }).eq("id", id).eq("owner_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ message: "Moved to trash. It is hidden from your normal dashboard, but Scopease keeps the record for proof and safety." });
}
