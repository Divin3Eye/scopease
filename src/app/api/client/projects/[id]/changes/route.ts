import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/supabase";
import { jsonBody, optionalText, requiredText } from "@/lib/validation";
import { audit, currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";

// A client can submit a request from their signed scope link; it starts as a freelancer-quoted draft.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params; const body = await jsonBody(req);
    const token = body.token;
    if (typeof token !== "string") return NextResponse.json({ error: "Invalid client link." }, { status: 400 });
    const user = await currentUser();
    if (!user || !user.email_confirmed_at) return NextResponse.json({ error: "Sign in and verify your email before requesting changes." }, { status: 401 });
    const invite = await entitledInvite(token);
    if (!invite || invite.project_id !== id || !sameEmail(user.email, invite.intended_email)) return NextResponse.json({ error: "This invitation is not assigned to this account." }, { status: 403 });
    const title = requiredText(body.title, "Request title", 300);
    const description = optionalText(body.description, "Request details", 10000) ?? "";
    const { error } = await supabaseAdmin().rpc("create_client_change_request", { p_project_id: id, p_scope_token: token, p_title: title, p_description: description });
    const response = rpcError(error); if (response) return response;
    await audit("change_requested", invite, user.id, { title });
    return NextResponse.json({ message: "Request sent. Your freelancer will add pricing and timing before you are asked to approve it." });
  } catch (error) { return apiError(error); }
}
