import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase";
import { SignOutButton } from "@/components/auth-buttons";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
  display: "swap",
});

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
    <html lang="en" className={`${inter.variable} ${sourceSerif.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-obsidian-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-obsidian-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        {/* Announcement bar — the single violet break, above all other UI */}
        <div className="bg-iris-pulse px-6 py-2.5 text-center text-[13px] font-medium text-white">
          <span className="mr-3">Early birds lock a $79 lifetime deal.</span>
          <a
            href="/login"
            className="inline-flex items-center gap-1 rounded-full border border-white px-3.5 py-1 text-[13px] text-white transition hover:bg-white hover:text-iris-pulse"
          >
            Claim lifetime <span aria-hidden>→</span>
          </a>
        </div>
        <header className="sticky top-0 z-40 border-b border-obsidian-ink/15 bg-canvas/95 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
            <a href="/" className="flex items-center gap-2" aria-label="Scopease home">
              <span aria-hidden className="h-2 w-2 rounded-full bg-obsidian-ink" />
              <span className="text-base font-bold tracking-tight text-obsidian-ink">
                scopease
              </span>
            </a>
            <nav className="flex items-center gap-1 text-sm" aria-label="Primary">
              {userEmail ? (
                <>
                  <a
                    href="/dashboard"
                    className="rounded-lg px-3 py-1.5 text-obsidian-ink transition hover:bg-black/5"
                  >
                    Dashboard
                  </a>
                  <a
                    href="/projects/new"
                    className="hidden rounded-lg px-3 py-1.5 text-obsidian-ink transition hover:bg-black/5 sm:inline"
                  >
                    New project
                  </a>
                  <span
                    className="hidden max-w-40 truncate px-2 text-xs text-fog md:inline"
                    title={userEmail}
                  >
                    {userEmail}
                  </span>
                  <SignOutButton />
                </>
              ) : (
                <>
                  <a
                    href="/dashboard"
                    className="rounded-lg px-3 py-1.5 text-obsidian-ink transition hover:bg-black/5"
                  >
                    Dashboard
                  </a>
                  <a
                    href="/projects/new"
                    className="hidden rounded-lg px-3 py-1.5 text-obsidian-ink transition hover:bg-black/5 sm:inline"
                  >
                    Pricing
                  </a>
                  <a
                    href="/login"
                    className="ml-1 rounded-full border border-obsidian-ink bg-transparent px-[18px] py-2 text-[15px] font-medium text-obsidian-ink transition hover:bg-obsidian-ink hover:text-white"
                  >
                    Log in
                  </a>
                </>
              )}
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl px-4 py-8 md:py-12">
          {children}
        </main>
        <footer className="border-t border-obsidian-ink/10 bg-canvas">
          <div className="dot-wash h-16 w-full" aria-hidden />
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pb-10 pt-2 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <p className="flex items-center gap-2 text-base font-bold tracking-tight text-obsidian-ink">
                <span aria-hidden className="h-2 w-2 rounded-full bg-obsidian-ink" />
                scopease
              </p>
              <p className="mt-2 max-w-xs text-sm text-fog">
                Lock scope. Price every extra. Invoice approved work only.
              </p>
            </div>
            <nav aria-label="Product">
              <p className="text-sm font-bold text-obsidian-ink">Product</p>
              <ul className="mt-2.5 space-y-2.5 text-sm">
                <li>
                  <a className="text-fog transition hover:text-iris-pulse" href="/dashboard">
                    Dashboard
                  </a>
                </li>
                <li>
                  <a
                    className="text-fog transition hover:text-iris-pulse"
                    href="/projects/new"
                  >
                    New project
                  </a>
                </li>
                <li>
                  <a className="text-fog transition hover:text-iris-pulse" href="/login">
                    Login
                  </a>
                </li>
              </ul>
            </nav>
            <nav aria-label="Company">
              <p className="text-sm font-bold text-obsidian-ink">Company</p>
              <ul className="mt-2.5 space-y-2.5 text-sm">
                <li>
                  <a className="text-fog transition hover:text-iris-pulse" href="/">
                    Home
                  </a>
                </li>
                <li>
                  <a className="text-fog transition hover:text-iris-pulse" href="/dashboard">
                    Pricing
                  </a>
                </li>
              </ul>
            </nav>
            <div>
              <p className="text-sm font-bold text-obsidian-ink">Phase 1 notes</p>
              <p className="mt-2.5 text-sm text-fog">
                USD-only · Razorpay stubbed · 1 active project on Free
              </p>
            </div>
          </div>
          <div className="border-t border-obsidian-ink/10">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-fog sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} Scopease — scope locked, money kept.</p>
              <p>Free tier: 1 active project · USD-only in Phase 1</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
