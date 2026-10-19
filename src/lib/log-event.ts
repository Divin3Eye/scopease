import { createBrowser } from "@/lib/supabase-browser";

export async function logProductEvent(event: "upgrade_wall_shown" | "upgrade_wall_click") {
  try {
    const sb = createBrowser();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    await sb.from("events").insert({ user_id: user.id, event });
  } catch {
    // Analytics must never block the UI.
  }
}
