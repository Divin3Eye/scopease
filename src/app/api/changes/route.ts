import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";
import { signToken } from "@/lib/tokens";

// POST /api/changes — log change request → quote USD+days → shareable link; project → Ready to Invoice only via invoice gen
export async function POST(req: Request) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const b = await req.json();
  if (!b.project_id || !b.title) return NextResponse.json({ error: "Project + title required" }, { status: 400 });

  const { data: c, error } = await sb.from("change_requests").insert({
    project_id: b.project_id,
    title: b.title,
    description: b.description ?? "",
    extra_cost_usd: b.extra_cost_usd ?? 0,
    extra_days: b.extra_days ?? 0,
    status: "Awaiting Approval",
  }).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const { token, expiresAt } = signToken({ kind: "change", changeId: c.id });
  await sb.from("change_requests").update({ approval_token: token, approval_token_expires_at: expiresAt.toISOString() }).eq("id", c.id);
  return NextResponse.json({
    message: "Change order ready — share the link (WhatsApp button on project page).",
    url: `${process.env.NEXT_PUBLIC_APP_URL}/c/${token}`,
  });
}
