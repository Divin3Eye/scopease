import { NextResponse } from "next/server";
import { apiError, rpcError } from "@/lib/api";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";
import { jsonBody, optionalText, requiredText } from "@/lib/validation";

// A client can submit a request from their signed scope link; it starts as a freelancer-quoted draft.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params; const body = await jsonBody(req);
    const token = body.token;
    if (typeof token !== "string") return NextResponse.json({ error: "Invalid client link." }, { status: 400 });
    const payload = verifyToken(token);
    if (!payload || payload.kind !== "scope" || payload.projectId !== id) return NextResponse.json({ error: "Invalid or expired client link." }, { status: 400 });
    const title = requiredText(body.title, "Request title", 300);
    const description = optionalText(body.description, "Request details", 10000) ?? "";
    const { error } = await supabaseAdmin().rpc("create_client_change_request", { p_project_id: id, p_scope_token: token, p_title: title, p_description: description });
    const response = rpcError(error); if (response) return response;
    return NextResponse.json({ message: "Request sent. Your freelancer will add pricing and timing before you are asked to approve it." });
  } catch (error) { return apiError(error); }
}
