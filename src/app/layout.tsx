import type { Metadata } from "next";
import "./globals.css";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase";
import { SignOutButton } from "@/components/auth-buttons";

export const metadata: Metadata = {
  title: "Scopease — stop losing money to scope creep",
  description:
    "Lock scope with clients, quote change orders, invoice only approved work. Built for freelancers.",
  openGraph: {
    title: "Scopease — stop losing money to scope creep",
    description:
      "Lock scope with clients, turn every new request into a priced change order, invoice only approved work.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Scopease — stop losing money to scope creep",
    description: "Lock scope. Approve change orders. Invoice approved work only.",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let userEmail: string | null = null;
  if (isSupabaseConfigured()) {
    try {
      const sb = await supabaseServer();
      const {
        data: { user },
      } = await sb.auth.getUser();
      userEmail = user?.email ?? null;
    } catch {
      userEmail = null;
    }
  }
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-zinc-950 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
            <a href="/" className="flex items-center gap-2" aria-label="Scopease home">
              <span aria-hidden className="h-3.5 w-3.5 rounded-full bg-lime-500 ring-2 ring-lime-200" />
              <span className="text-base font-bold tracking-tight text-zinc-950">Scopease</span>
            </a>
            <nav className="flex items-center gap-1 text-sm" aria-label="Primary">
              {userEmail ? (
                <>
                  <a href="/dashboard" className="rounded-lg px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950">
                    Dashboard
                  </a>
                  <a href="/projects/new" className="hidden rounded-lg px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 sm:inline">
                    New project
                  </a>
                  <span className="hidden max-w-40 truncate px-2 text-xs text-zinc-400 md:inline" title={userEmail}>
                    {userEmail}
                  </span>
                  <SignOutButton />
                </>
              ) : (
                <>
                  <a href="/dashboard" className="rounded-lg px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950">
                    Dashboard
                  </a>
                  <a
                    href="/login"
                    className="rounded-lg px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    Login
                  </a>
                  <a
                    href="/projects/new"
                    className="ml-1 rounded-xl bg-zinc-950 px-3.5 py-1.5 font-medium text-white hover:bg-zinc-800"
                  >
                    Start free
                  </a>
                </>
              )}
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl px-4 py-8 md:py-12">{children}</main>
        <footer className="border-t border-zinc-200 bg-white">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Scopease — scope locked, money kept.</p>
            <p>Free tier: 1 active project · USD-only in Phase 1</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
