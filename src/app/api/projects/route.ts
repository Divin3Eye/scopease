import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { supabaseServer } from "@/lib/supabase";
import { email, jsonBody, money, nonNegativeInteger, requiredText } from "@/lib/validation";

// POST /api/projects — USD-only, Free = 1 active project
export async function POST(req: Request) {
 try { const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  await sb.from("profiles").upsert({ id: user.id, email: user.email });

  const b = await jsonBody(req);
  const client_name = requiredText(b.client_name, "Client name", 200);
  const client_email = email(b.client_email);
  const scope_text = requiredText(b.scope_text, "Scope", 20000);
  const base_price_usd = money(b.base_price_usd, "Base price");
  const revisions_included = b.revisions_included === undefined ? 2 : nonNegativeInteger(b.revisions_included, "Included revisions", 1000);

  const { data: existing } = await sb.from("projects").select("id").eq("owner_id", user.id).eq("archived", false);
  const { data: profile } = await sb.from("profiles").select("plan").eq("id", user.id).single();
  if (profile?.plan === "free" && (existing?.length ?? 0) >= 1)
    return NextResponse.json({ error: "Starter plan: 1 active project. Archive your current project first." }, { status: 402 });

  const { data, error } = await sb.from("projects").insert({
    owner_id: user.id,
    client_name, client_email, scope_text, base_price_usd,
    currency: "USD",
    revisions_included,
  }).select("id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
  } catch (error) { return apiError(error); }
}
