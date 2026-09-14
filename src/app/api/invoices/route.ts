import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseServer } from "@/lib/supabase";
import { jsonBody, tax } from "@/lib/validation";
import { secureMutation } from "@/lib/security";

// POST /api/invoices { project_id, tax_percent? } — one-click from scope + approved changes
// Numbering INV-001… via DB sequence default. Project → Ready to Invoice.
export async function POST(req: Request) {
 try {
  const blocked = secureMutation(req, "invoices:create", 20);
  if (blocked) return blocked;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const body = await jsonBody(req); const project_id = body.project_id;
  if (typeof project_id !== "string") return NextResponse.json({ error: "Project is required." }, { status: 400 });
  const { data, error } = await sb.rpc("create_project_invoice", { p_project_id: project_id, p_tax_percent: tax(body.tax_percent ?? 0) }).single();
  const response = rpcError(error); if (response) return response;
  const inv = data as { id: string; number: string } | null;
  if (!inv) return NextResponse.json({ error: "Could not create the invoice." }, { status: 400 });
  return NextResponse.json({ message: `Invoice ${inv.number} generated.`, id: inv.id });
 } catch (error) { return apiError(error); }
}
