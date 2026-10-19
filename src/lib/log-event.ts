import { createBrowser } from "@/lib/supabase-browser";

export async function logProductEvent(event: "upgrade_wall_shown" | "upgrade_wall_click") {
  try {
    const sb = createBrowser();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) return;
    const { error } = await sb.from("events").insert({ user_id: user.id, event });
    if (error) console.error("events insert failed", error.message);
  } catch (err) {
    console.error("events insert failed", err);
  }
}
