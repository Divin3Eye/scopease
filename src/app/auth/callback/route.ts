import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// GET /auth/callback?code=...&next=/dashboard
// Supabase (magic link + Google OAuth) redirects here. We exchange the
// code for a session cookie, ensure a profiles row exists, then redirect.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (!code) return NextResponse.redirect(`${origin}/login?error=no_code`);

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (pairs) =>
          pairs.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          ),
      },
    }
  );

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(error?.message ?? "callback_failed")}`
    );
  }

  // Ensure a profiles row so RLS + project creation work on first login.
  await supabase
    .from("profiles")
    .upsert({ id: data.user.id, email: data.user.email }, { onConflict: "id" });

  // Use 303 so the browser follows with a GET.
  return NextResponse.redirect(`${origin}${next}`, { status: 303 });
}
