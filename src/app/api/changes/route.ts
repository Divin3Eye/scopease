import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseServer } from "@/lib/supabase";
import { changeLink, linkExpiryDays, signToken } from "@/lib/tokens";
import { jsonBody, money, nonNegativeInteger, optionalText, requiredText } from "@/lib/validation";
import { sendEmail } from "@/lib/email";
import { secureMutation } from "@/lib/security";

// POST /api/changes — log change request → quote USD+days → shareable link; project → Ready to Invoice only via invoice gen
export async function POST(req: Request) {
 try {
  const blocked = secureMutation(req, "changes:create", 20);
  if (blocked) return blocked;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const b = await jsonBody(req);
  if (typeof b.project_id !== "string") return NextResponse.json({ error: "Project is required." }, { status: 400 });
  const title = requiredText(b.title, "Change title", 300); const description = optionalText(b.description, "Description", 10000) ?? "";
  const cost = money(b.extra_cost_usd, "Extra cost"); const days = nonNegativeInteger(b.extra_days, "Extra days", 100000);
  const expiryDays = linkExpiryDays(b.link_expiry_days);
  // Generate an id up front so the signed link and record are committed together by the RPC.
  const changeId = crypto.randomUUID(); const { token, expiresAt } = signToken({ kind: "change", changeId }, expiryDays);
  const { data, error } = await sb.rpc("create_change_quote", { p_change_id: changeId, p_project_id: b.project_id, p_title: title, p_description: description, p_cost: cost, p_days: days, p_token: token, p_expires_at: expiresAt.toISOString() });
  const response = rpcError(error); if (response) return response;
  if (data !== changeId) return NextResponse.json({ error: "Could not create the change order." }, { status: 400 });
  const { data: project } = await sb.from("projects").select("client_email, client_name").eq("id", b.project_id).single();
  const url = changeLink(token);
  if (project) await sendEmail({
    to: project.client_email,
    subject: `Change order ready: ${title}`,
    text: `Hi ${project.client_name},

A change order is ready for your review in Scopease.

Change: ${title}
Extra cost: ${cost.toFixed(2)} INR
Extra time: ${days} day${days === 1 ? "" : "s"}

Review it here:
${url}

This link expires in ${expiryDays} day${expiryDays === 1 ? "" : "s"}. Please use this same email address when you sign in or create your client account. You can approve it if the change looks right, or decline it if it needs another quote.`,
    ctaUrl: url,
    ctaLabel: "Review change order",
  });
  return NextResponse.json({
    message: `Change order ready. The link expires in ${expiryDays} day${expiryDays === 1 ? "" : "s"}.`,
    url,
  });
 } catch (error) { return apiError(error); }
}
