import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

let browserClient: SupabaseClient | null = null;
let linkClient: SupabaseClient | null = null;

// Session client: cookie-backed, server-readable. Use for reading the
// session, establishing it in /auth/callback, password sign-in, and sign-out.
export function createBrowser() {
  browserClient ??= createBrowserClient(url, anon);
  return browserClient;
}

// Link-issuing client: plain supabase-js with implicit flow. Use ONLY to
// request magic links, email sign-ups, and OAuth redirects.
//
// Why two clients: @supabase/ssr's createBrowserClient hardcodes
// `flowType: "pkce"` (it spreads user options first, then forces pkce), so
// every email it triggers carries a one-time ?code= redeemable ONLY in the
// exact browser holding the PKCE verifier cookie — open it anywhere else and
// the exchange dies with "code verifier not found". A plain client with
// implicit flow makes Supabase send token/hash links instead, which
// /auth/callback redeems via verifyOtp / URL-hash detection on any device.
export function createLinkClient() {
  linkClient ??= createClient(url, anon, {
    auth: {
      storageKey: "scopease-link-client",
      flowType: "implicit",
      persistSession: false,
      detectSessionInUrl: false,
      autoRefreshToken: false,
    },
  });
  return linkClient;
}
