import { NextResponse } from "next/server";
import { persistentRateLimit } from "@/lib/abuse-protection";
import { createProjectApprovalInvitation, inviteExpiryDays } from "@/lib/approval-security";
import { supabaseServer } from "@/lib/supabase";
import { secureMutation } from "@/lib/security";
import { findOwnedProject } from "@/lib/project-repository";

// POST /api/projects/[id]/approve-link — (re)generate verified approval link
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = secureMutation(req, "projects:approve-link", 20);
  if (blocked) return blocked;
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });

  const { data: project } = await findOwnedProject(sb, id, user.id, "id, client_name, client_email, scope_text, base_price_usd, revisions_included");
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
  const limitedByProject = await persistentRateLimit({ action: "projects:approve-link:project", identifier: `${user.id}:${id}`, limit: 6, windowMinutes: 60 });
  if (limitedByProject) return limitedByProject;
  const limitedByClient = await persistentRateLimit({ action: "projects:approve-link:client-email", identifier: project.client_email, limit: 10, windowMinutes: 24 * 60 });
  if (limitedByClient) return limitedByClient;
  const body = await req.json().catch(() => ({}));
  const days = inviteExpiryDays(body.expires_in_days);
  const invite = await createProjectApprovalInvitation(project, user.id, days);
  return NextResponse.json({
    message: invite.sent
      ? `1 approval link has been sent to the client. It expires in ${days} day${days === 1 ? "" : "s"}.`
      : "Approval link ready. Email delivery is not configured yet.",
    url: invite.url,
    email_sent: invite.sent,
  });
}
