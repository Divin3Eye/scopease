import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { persistentRateLimit } from "@/lib/abuse-protection";
import { createProjectApprovalInvitation, inviteExpiryDays } from "@/lib/approval-security";
import { supabaseServer } from "@/lib/supabase";
import { secureMutation } from "@/lib/security";
import { email, jsonBody, money, nonNegativeInteger, requiredText } from "@/lib/validation";

export async function GET() {
  try {
    const sb = await supabaseServer();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
    const [{ count }, { data: profile }] = await Promise.all([
      sb.from("projects").select("id", { count: "exact", head: true }).eq("owner_id", user.id),
      sb.from("profiles").select("plan").eq("id", user.id).single(),
    ]);
    const plan = profile?.plan === "pro" ? "pro" : "free";
    const ownedCount = count ?? 0;
    return NextResponse.json({
      plan,
      ownedCount,
      blocked: plan === "free" && ownedCount >= 1,
    });
  } catch (error) {
    return apiError(error);
  }
}

// POST /api/projects — USD-only, Free = 1 project including hidden/deleted
export async function POST(req: Request) {
 try { const sb = await supabaseServer();
  const blocked = secureMutation(req, "projects:create", 12);
  if (blocked) return blocked;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  await sb.from("profiles").upsert({ id: user.id, email: user.email });

  const b = await jsonBody(req);
  const client_name = requiredText(b.client_name, "Client name", 200);
  const client_email = email(b.client_email);
  const scope_text = requiredText(b.scope_text, "Scope", 20000);
  const base_price_usd = money(b.base_price_usd, "Base price");
  const revisions_included = b.revisions_included === undefined ? 2 : nonNegativeInteger(b.revisions_included, "Included revisions", 1000);
  const approval_expires_in_days = inviteExpiryDays(b.approval_expires_in_days);
  const limitedByUser = await persistentRateLimit({ action: "projects:create:user", identifier: user.id, limit: 8, windowMinutes: 60 });
  if (limitedByUser) return limitedByUser;
  const limitedByClient = await persistentRateLimit({ action: "projects:create:client-email", identifier: client_email, limit: 12, windowMinutes: 24 * 60 });
  if (limitedByClient) return limitedByClient;

  const { count: ownedCount } = await sb.from("projects").select("id", { count: "exact", head: true }).eq("owner_id", user.id);
  const { data: profile } = await sb.from("profiles").select("plan").eq("id", user.id).single();
  if (profile?.plan !== "pro" && (ownedCount ?? 0) >= 1)
    return NextResponse.json({ error: "Your free project is in use.", code: "upgrade_wall" }, { status: 402 });

  const { data, error } = await sb.from("projects").insert({
    owner_id: user.id,
    client_name, client_email, scope_text, base_price_usd,
    currency: "USD",
    revisions_included,
  }).select("id, client_name, client_email, scope_text, base_price_usd, revisions_included").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const invite = await createProjectApprovalInvitation(data, user.id, approval_expires_in_days);
  return NextResponse.json({
    id: data.id,
    message: invite.sent
      ? "Project created and 1 approval link has been sent to the client."
      : invite.emailConfigured
        ? "Project created and 1 approval link is ready, but email delivery failed. Copy the approval link while we show the delivery issue in logs."
        : "Project created and 1 approval link is ready. Email delivery is not configured yet.",
    approval_url: invite.url,
    approval_email_sent: invite.sent,
    approval_email_error: invite.emailError,
  });
  } catch (error) { return apiError(error); }
}
