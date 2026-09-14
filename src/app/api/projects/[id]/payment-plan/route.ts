import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { supabaseServer } from "@/lib/supabase";
import { secureMutation } from "@/lib/security";
import { jsonBody, money, optionalText } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const blocked = secureMutation(req, "projects:payment-plan", 30);
    if (blocked) return blocked;
    const { id } = await params;
    const sb = await supabaseServer();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
    const body = await jsonBody(req);
    const deposit = body.deposit_amount_usd === "" || body.deposit_amount_usd === null ? null : money(body.deposit_amount_usd, "Deposit amount");
    const fields = {
      deposit_amount_usd: deposit,
      deposit_due_at: typeof body.deposit_due_at === "string" && body.deposit_due_at ? new Date(body.deposit_due_at).toISOString() : null,
      final_payment_due_at: typeof body.final_payment_due_at === "string" && body.final_payment_due_at ? new Date(body.final_payment_due_at).toISOString() : null,
      payment_plan_label: optionalText(body.payment_plan_label, "Payment plan label", 120) ?? null,
      deposit_paid_at: body.deposit_paid === true ? new Date().toISOString() : body.deposit_paid === false ? null : undefined,
    };
    if (Object.values(fields).some((value) => typeof value === "string" && value === "Invalid Date"))
      return NextResponse.json({ error: "Payment dates must be valid." }, { status: 400 });
    const { error } = await sb.from("projects").update(Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined))).eq("id", id).eq("owner_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ message: "Payment plan saved." });
  } catch (error) { return apiError(error); }
}
