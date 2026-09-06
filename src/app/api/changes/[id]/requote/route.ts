import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { signToken } from "@/lib/tokens";

// POST /api/changes/[id]/requote { extra_cost_usd?, extra_days?, title?, description? }
// Declined/Draft → fresh quote + fresh 14-day link
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const b = await req.json();
  const patch: Record<string, unknown> = { status: "Awaiting Approval", decline_note: null };
  for (const k of ["extra_cost_usd", "extra_days", "title", "description"]) if (b[k] !== undefined) patch[k] = b[k];
  const { token, expiresAt } = signToken({ kind: "change", changeId: id });
  patch.approval_token = token;
  patch.approval_token_expires_at = expiresAt.toISOString();
  const { error } = await sb.from("change_requests").update(patch).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ message: "Re-quoted — new link valid 14 days.", url: `${process.env.NEXT_PUBLIC_APP_URL}/c/${token}` });
}
