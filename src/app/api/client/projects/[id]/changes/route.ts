import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/supabase";
import { jsonBody, optionalText, requiredText } from "@/lib/validation";
import { audit, currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";
import { secureMutation } from "@/lib/security";

// A client can submit a request from their signed scope link; it starts as a freelancer-quoted draft.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const blocked = secureMutation(req, "client:changes:create", 20);
    if (blocked) return blocked;
    const { id } = await params; const body = await jsonBody(req);
    const token = typeof body.token === "string" ? body.token : null;
    const user = await currentUser();
    if (!user || !user.email_confirmed_at) return NextResponse.json({ error: "Sign in and verify your email before requesting changes." }, { status: 401 });
    const admin = supabaseAdmin();
    const invite = token ? await entitledInvite(token) : null;
    if (token && (!invite || invite.project_id !== id || !sameEmail(user.email, invite.intended_email))) return NextResponse.json({ error: "This invitation is not assigned to this account." }, { status: 403 });
    if (!token) {
      const { data: project } = await admin.from("projects").select("id").eq("id", id).eq("client_email", user.email).not("scope_approved_at", "is", null).maybeSingle();
      if (!project) return NextResponse.json({ error: "This project is not assigned to this account." }, { status: 403 });
    }
    const title = requiredText(body.title, "Request title", 300);
    const description = optionalText(body.description, "Request details", 10000) ?? "";
    const { error } = token
      ? await admin.rpc("create_client_change_request", { p_project_id: id, p_scope_token: token, p_title: title, p_description: description })
      : await admin.from("change_requests").insert({ project_id: id, title, description, status: "Draft Quote", initiated_by: "client" });
    const response = rpcError(error); if (response) return response;
    if (invite) await audit("change_requested", invite, user.id, { title });
    return NextResponse.json({ message: "Request sent. Your freelancer will add pricing and timing before you are asked to approve it." });
  } catch (error) { return apiError(error); }
}
