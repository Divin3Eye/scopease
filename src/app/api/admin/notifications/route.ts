import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { persistentRateLimit } from "@/lib/abuse-protection";
import { isScopeaseAdmin } from "@/lib/admin";
import { secureMutation } from "@/lib/security";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { jsonBody, requiredText } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const blocked = secureMutation(req, "admin:notifications:create", 10);
    if (blocked) return blocked;

    const sb = await supabaseServer();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user?.email || !isScopeaseAdmin(user.email)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const limited = await persistentRateLimit({ action: "admin:notifications:create", identifier: user.id, limit: 20, windowMinutes: 24 * 60 });
    if (limited) return limited;

    const body = await jsonBody(req);
    const title = requiredText(body.title, "Notification title", 160);
    const message = requiredText(body.body, "Notification body", 2000);
    const kind = body.kind === "forever" ? "forever" : "dismissible";

    const { data, error } = await supabaseAdmin()
      .from("dashboard_notifications")
      .insert({ title, body: message, kind, created_by: user.id, created_by_email: user.email })
      .select("id, title, body, kind, created_at")
      .single();
    if (error || !data) return NextResponse.json({ error: error?.message ?? "Unable to create notification." }, { status: 400 });

    return NextResponse.json({ notification: data });
  } catch (error) {
    return apiError(error);
  }
}
