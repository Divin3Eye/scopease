import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";
import { jsonBody, requiredText } from "@/lib/validation";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const body = await jsonBody(req); const messageBody = requiredText(body.body, "Message", 5000); const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in before sending a message." }, { status: 401 });
  const token = typeof body.token === "string" ? body.token : null;
  let role: "freelancer" | "client"; let name = user.email ?? "Client"; let db = supabaseAdmin();
  if (token) { const invite = await entitledInvite(token); if (!invite || invite.project_id !== id || !user.email_confirmed_at || !sameEmail(user.email, invite.intended_email)) return NextResponse.json({ error: "This invitation is not assigned to this account." }, { status: 403 }); role = "client"; }
  else {
    db = await supabaseServer();
    const { data: ownedProject } = await db.from("projects").select("client_name").eq("id", id).eq("owner_id", user.id).single();
    if (ownedProject) role = "freelancer";
    else {
      const { data: clientProject } = await supabaseAdmin().from("projects").select("id").eq("id", id).eq("client_email", user.email).not("scope_approved_at", "is", null).maybeSingle();
      if (!clientProject || !user.email_confirmed_at) return NextResponse.json({ error: "Project not found." }, { status: 404 });
      db = supabaseAdmin();
      role = "client";
    }
    name = user.email ?? role;
  }
  const { data: message, error } = await db.from("project_messages").insert({ project_id: id, author_user_id: user.id, author_role: role, author_name: name, body: messageBody }).select("id, author_role, author_name, body, created_at").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 }); return NextResponse.json({ message });
}
