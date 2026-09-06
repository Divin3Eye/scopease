import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase";

// POST /api/invoices { project_id, tax_percent? } — one-click from scope + approved changes
// Numbering INV-001… via DB sequence default. Project → Ready to Invoice.
export async function POST(req: Request) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { project_id, tax_percent = 0 } = await req.json();

  const { data: p } = await sb.from("projects").select("*").eq("id", project_id).eq("owner_id", user.id).single();
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data: approved } = await sb.from("change_requests").select("extra_cost_usd").eq("project_id", project_id).eq("status", "Approved");

  const subtotal = Number(p.base_price_usd) + (approved ?? []).reduce((s, c) => s + Number(c.extra_cost_usd), 0);
  const total = subtotal * (1 + Number(tax_percent) / 100);
  const { data: inv, error } = await sb.from("invoices").insert({
    project_id, subtotal_usd: subtotal.toFixed(2), tax_percent, total_usd: total.toFixed(2),
    razorpay_link: null, // STUB — Phase 2 wires Razorpay
  }).select("id, number").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  await sb.from("projects").update({ status: "Ready to Invoice" }).eq("id", project_id);
  return NextResponse.json({ message: `Invoice ${inv.number} generated.`, id: inv.id });
}
