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
  const { data: allowed, error: limitError } = await admin.rpc("consume_abuse_rate_limit", {
    p_action: action,
    p_identifier_hash: identifierHash,
    p_limit: limit,
    p_window_minutes: windowMinutes,
  });

  if (limitError) {
    console.error("Rate limit check failed", { action, error: limitError.message });
    return NextResponse.json({ error: "Unable to verify request safety. Please try again." }, { status: 503 });
  }

  if (!allowed) {
    return NextResponse.json({ error: "Too many attempts. Please wait before trying again." }, { status: 429 });
  }

  if (Math.random() < 0.02) {
    const stale = new Date(Date.now() - 7 * 24 * 60 * 60_000).toISOString();
    admin.from("abuse_rate_events").delete().lt("created_at", stale).then(({ error }) => {
      if (error) console.error("Rate limit cleanup failed", { error: error.message });
    });
  }

  return null;
}
