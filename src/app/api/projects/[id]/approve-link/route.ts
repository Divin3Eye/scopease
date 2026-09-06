import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { signToken } from "@/lib/tokens";

// POST /api/projects/[id]/approve-link — (re)generate 14-day signed approval link
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const { token, expiresAt } = signToken({ kind: "scope", projectId: id });
  const { error } = await sb.from("projects").update({
    scope_token: token, scope_token_expires_at: expiresAt.toISOString(), status: "Awaiting Approval",
  }).eq("id", id).eq("owner_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({
    message: "Approval link ready — valid 14 days, no login needed for client.",
    url: `${process.env.NEXT_PUBLIC_APP_URL}/a/${token}`,
  });
}
