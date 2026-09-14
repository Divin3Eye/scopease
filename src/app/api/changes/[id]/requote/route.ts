import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseServer } from "@/lib/supabase";
import { changeLink, linkExpiryDays, signToken } from "@/lib/tokens";
import { jsonBody, money, nonNegativeInteger, optionalText, requiredText } from "@/lib/validation";
import { sendEmail } from "@/lib/email";
import { secureMutation } from "@/lib/security";

// POST /api/changes/[id]/requote { extra_cost_usd?, extra_days?, title?, description? }
// Declined/Draft → fresh quote + fresh 14-day link
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
 try {
  const blocked = secureMutation(req, "changes:requote", 20);
  if (blocked) return blocked;
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const b = await jsonBody(req);
  const { data: existing } = await sb.from("change_requests").select("title, description, extra_cost_usd, extra_days, project_id").eq("id", id).single();
  if (!existing) return NextResponse.json({ error: "Change request not found." }, { status: 404 });
  const title = b.title === undefined ? existing.title : requiredText(b.title, "Change title", 300);
  const description = b.description === undefined ? existing.description : optionalText(b.description, "Description", 10000) ?? "";
  const cost = b.extra_cost_usd === undefined ? Number(existing.extra_cost_usd) : money(b.extra_cost_usd, "Extra cost");
  const days = b.extra_days === undefined ? Number(existing.extra_days) : nonNegativeInteger(b.extra_days, "Extra days", 100000);
  const expiryDays = linkExpiryDays(b.link_expiry_days);
  const { token, expiresAt } = signToken({ kind: "change", changeId: id }, expiryDays);
  const { error } = await sb.rpc("requote_change", { p_change_id: id, p_title: title, p_description: description, p_cost: cost, p_days: days, p_token: token, p_expires_at: expiresAt.toISOString() });
  const response = rpcError(error); if (response) return response;
  const { data: project } = await sb.from("projects").select("client_email, client_name").eq("id", existing.project_id).single();
  const url = changeLink(token);
  if (project) await sendEmail({
    to: project.client_email,
    subject: `Updated change order ready: ${title}`,
    text: `Hi ${project.client_name},

The change order quote has been updated in Scopease.

Change: ${title}
Updated extra cost: ${cost.toFixed(2)} INR
Updated extra time: ${days} day${days === 1 ? "" : "s"}

Review the updated quote here:
${url}

This link expires in ${expiryDays} day${expiryDays === 1 ? "" : "s"}. Please use this same email address when you sign in or create your client account. You can approve it if the change looks right, or decline it if it still needs adjustment.`,
    ctaUrl: url,
    ctaLabel: "Review updated quote",
  });
  return NextResponse.json({ message: `Re-quoted. The new link expires in ${expiryDays} day${expiryDays === 1 ? "" : "s"}.`, url });
 } catch (error) { return apiError(error); }
}
