import { NextResponse } from "next/server";
import { persistentRateLimit } from "@/lib/abuse-protection";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";
import { jsonBody, requiredText } from "@/lib/validation";
import { rateLimit, secureMutation } from "@/lib/security";

async function messageAccess(projectId: string, token: string | null) {
  const user = await currentUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in before using project messages." }, { status: 401 }) };
  let role: "freelancer" | "client";
  let name = user.email ?? "Client";
  let db = supabaseAdmin();
  if (token) {
    const invite = await entitledInvite(token);
    if (!invite || invite.project_id !== projectId || !user.email_confirmed_at || !sameEmail(user.email, invite.intended_email)) {
      return { error: NextResponse.json({ error: "This invitation is not assigned to this account." }, { status: 403 }) };
    }
    role = "client";
  } else {
    const userDb = await supabaseServer();
    const { data: ownedProject } = await userDb.from("projects").select("client_name").eq("id", projectId).eq("owner_id", user.id).single();
    if (ownedProject) {
      role = "freelancer";
      db = userDb;
    } else {
      const { data: clientProject } = await db.from("projects").select("id").eq("id", projectId).eq("client_email", user.email).not("scope_approved_at", "is", null).maybeSingle();
      if (!clientProject || !user.email_confirmed_at) return { error: NextResponse.json({ error: "Project not found." }, { status: 404 }) };
      role = "client";
    }
    name = user.email ?? role;
  }
  return { user, role, name, db };
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const limited = rateLimit(req, "messages:list", 120);
  if (limited) return limited;
  const { id } = await params;
  const token = new URL(req.url).searchParams.get("token");
  const access = await messageAccess(id, token);
  if (access.error) return access.error;
  const { data, error } = await access.db.from("project_messages").select("id, author_role, author_name, body, created_at").eq("project_id", id).order("created_at");
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ messages: data ?? [] });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = secureMutation(req, "messages:create", 30);
  if (blocked) return blocked;
  const { id } = await params; const body = await jsonBody(req); const messageBody = requiredText(body.body, "Message", 5000);
  const token = typeof body.token === "string" ? body.token : null;
  const access = await messageAccess(id, token);
  if (access.error) return access.error;
  const { user, role, name, db } = access;
  const limited = await persistentRateLimit({ action: "messages:create:user-project", identifier: `${user.id}:${id}`, limit: 80, windowMinutes: 60 });
  if (limited) return limited;
  const { data: message, error } = await db.from("project_messages").insert({ project_id: id, author_user_id: user.id, author_role: role, author_name: name, body: messageBody }).select("id, author_role, author_name, body, created_at").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 }); return NextResponse.json({ message });
}
