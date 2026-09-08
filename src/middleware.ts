import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Refreshes the Supabase session cookie on every request so that
// Server Components (dashboard, project pages) see the logged-in user.
// Without this, sb.auth.getUser() returns null even after a successful login.
export async function middleware(request: NextRequest) {
  // Skip when Supabase isn't configured (local boot without .env.local).
  if (!url || !anon || anon.includes("paste-")) return NextResponse.next();

  // Safety net: if Supabase redirected a login to the Site URL instead of
  // /auth/callback (happens when /auth/callback isn't in the Redirect URLs
  // allowlist yet), forward the auth params to the callback so the session
  // still gets established instead of silently landing logged-out.
  const hasAuthParams =
    request.nextUrl.searchParams.has("token_hash") ||
    request.nextUrl.searchParams.has("code");
  if (hasAuthParams && request.nextUrl.pathname !== "/auth/callback") {
    const dest = request.nextUrl.clone();
    dest.pathname = "/auth/callback";
    return NextResponse.redirect(dest);
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  await supabase.auth.getUser();

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
