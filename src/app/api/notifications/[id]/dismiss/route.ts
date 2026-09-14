import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { secureMutation } from "@/lib/security";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const blocked = secureMutation(req, "notifications:dismiss", 60);
    if (blocked) return blocked;
    const { id } = await params;
    const sb = await supabaseServer();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return NextResponse.json({ error: "Login required." }, { status: 401 });

    const { data: notification } = await supabaseAdmin().from("dashboard_notifications").select("id, kind, active").eq("id", id).maybeSingle();
    if (!notification?.active) return NextResponse.json({ ok: true });
    if (notification.kind !== "dismissible") return NextResponse.json({ ok: true });

    const { error } = await supabaseAdmin().from("dashboard_notification_dismissals").upsert({ notification_id: id, user_id: user.id });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
