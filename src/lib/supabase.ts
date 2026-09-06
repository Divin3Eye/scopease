import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () =>
  Boolean(url && anon && !anon.includes("paste-"));

export const setupHint =
  "Supabase not configured — copy .env.example to .env.local, fill in NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY, run supabase/schema.sql in the Supabase SQL Editor, then restart (see SETUP.md).";

export async function supabaseServer() {
  if (!isSupabaseConfigured()) throw new Error(setupHint);
  const store = await cookies();
  return createServerClient(url!, anon!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (pairs) => pairs.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}

// Service-role: server-only, used by public approval-link routes AFTER JWT verification.
export function supabaseAdmin() {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    throw new Error(setupHint);
  return createClient(url!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}
