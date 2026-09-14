import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseServer } from "@/lib/supabase";
import { jsonBody, optionalText } from "@/lib/validation";
import { secureMutation } from "@/lib/security";

// POST /api/invoices/[id]/pay { paid_by } — manual Mark as Paid, logs who + when. Project → Completed.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
 try {
  const blocked = secureMutation(req, "invoices:pay", 20);
  if (blocked) return blocked;
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { paid_by } = await jsonBody(req);
  const paidBy = optionalText(paid_by, "Paid by", 200) || user.email || "Freelancer";
  const now = new Date().toISOString();
  const { error } = await sb.rpc("mark_invoice_paid", { p_invoice_id: id, p_paid_by: paidBy, p_paid_at: now });
  const response = rpcError(error); if (response) return response;
  return NextResponse.json({ message: `Marked paid by ${paidBy} at ${now}.` });
 } catch (error) { return apiError(error); }
}
