import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

type PersistentLimitInput = {
  action: string;
  identifier: string | null | undefined;
  limit: number;
  windowMinutes: number;
};

function hashIdentifier(value: string) {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export async function persistentRateLimit({ action, identifier, limit, windowMinutes }: PersistentLimitInput) {
  if (!identifier) return null;

  const admin = supabaseAdmin();
  const identifierHash = hashIdentifier(identifier);
  const since = new Date(Date.now() - windowMinutes * 60_000).toISOString();

  const { count, error: countError } = await admin
    .from("abuse_rate_events")
    .select("id", { count: "exact", head: true })
    .eq("action", action)
    .eq("identifier_hash", identifierHash)
    .gte("created_at", since);

  if (countError) {
    console.error("Rate limit check failed", { action, error: countError.message });
    return NextResponse.json({ error: "Unable to verify request safety. Please try again." }, { status: 503 });
  }

  if ((count ?? 0) >= limit) {
    return NextResponse.json({ error: "Too many attempts. Please wait before trying again." }, { status: 429 });
  }

  const { error: insertError } = await admin.from("abuse_rate_events").insert({ action, identifier_hash: identifierHash });
  if (insertError) {
    console.error("Rate limit record failed", { action, error: insertError.message });
    return NextResponse.json({ error: "Unable to verify request safety. Please try again." }, { status: 503 });
  }

  if (Math.random() < 0.02) {
    const stale = new Date(Date.now() - 7 * 24 * 60 * 60_000).toISOString();
    admin.from("abuse_rate_events").delete().lt("created_at", stale).then(({ error }) => {
      if (error) console.error("Rate limit cleanup failed", { error: error.message });
    });
  }

  return null;
}
