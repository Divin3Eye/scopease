import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

// POST /api/projects — USD-only, Free = 1 active project
export async function POST(req: Request) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  await sb.from("profiles").upsert({ id: user.id, email: user.email });

  const b = await req.json();
  if (!b.client_name || !b.scope_text || !(Number(b.base_price_usd) >= 0))
    return NextResponse.json({ error: "Client name, scope, and USD price required" }, { status: 400 });

  const { data: existing } = await sb.from("projects").select("id").eq("owner_id", user.id).eq("archived", false);
  const { data: profile } = await sb.from("profiles").select("plan").eq("id", user.id).single();
  if (profile?.plan === "free" && (existing?.length ?? 0) >= 1)
    return NextResponse.json({ error: "Free tier: 1 active project. Archive your current project first." }, { status: 402 });

  const { data, error } = await sb.from("projects").insert({
    owner_id: user.id,
    client_name: b.client_name,
    client_email: b.client_email ?? "",
    scope_text: b.scope_text,
    base_price_usd: b.base_price_usd,
    currency: "USD",
    revisions_included: b.revisions_included ?? 2,
  }).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
