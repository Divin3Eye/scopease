import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase";
import { Settings } from "lucide-react";
import { SignOutButton } from "@/components/auth-buttons";
import Link from "next/link";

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
        {!userEmail && <div className="bg-carbon px-6 py-2.5 text-center text-[13px] font-medium text-white">
          <span className="mr-3">Keep scope clear. Keep every approved dollar.</span>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1 rounded-full border border-white/40 px-3.5 py-1 text-[13px] text-white transition hover:bg-white hover:text-carbon"
          >
            Claim lifetime <span aria-hidden>→</span>
          </Link>
        </div>}
        <header className="sticky top-0 z-40 border-b border-obsidian-ink/15 bg-canvas/95 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2" aria-label="Scopease home">
              <span aria-hidden className="h-2 w-2 rounded-full bg-obsidian-ink" />
              <span className="text-base font-bold tracking-tight text-obsidian-ink">
                scopease
              </span>
            </Link>
            <nav className="flex items-center gap-1 text-sm" aria-label="Primary">
              {userEmail ? (
                <>
                  <Link
                    href="/dashboard"
                    className="rounded-lg px-3 py-1.5 text-obsidian-ink transition hover:bg-black/5"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/projects/new"
                    className="hidden rounded-lg px-3 py-1.5 text-obsidian-ink transition hover:bg-black/5 sm:inline"
                  >
                    New project
                  </Link>
                  <Link
                    href="/account/settings"
                    className="hidden rounded-lg px-3 py-1.5 text-obsidian-ink transition hover:bg-black/5 sm:inline-flex sm:items-center sm:gap-1.5"
                  >
                    <Settings className="h-3.5 w-3.5" /> Account
                  </Link>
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
                  <Link
                    href="/login"
                    className="ml-1 rounded-full border border-obsidian-ink bg-transparent px-[18px] py-2 text-[15px] font-medium text-obsidian-ink transition hover:bg-obsidian-ink hover:text-white"
                  >
                    Log in
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl px-4 py-8 md:py-12">
          {children}
        </main>
        <footer className="border-t border-obsidian-ink/10 bg-[#101613] text-white">
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
            <div>
              <p className="flex items-center gap-2 text-base font-bold tracking-tight text-white">
                <span aria-hidden className="h-2 w-2 rounded-full bg-white" />
                scopease
              </p>
              <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
                A calm project file for approvals, changes, messages, invoices, and proof records.
              </p>
            </div>
            <nav aria-label="Product">
              <p className="text-sm font-bold text-white">Product</p>
              <ul className="mt-2.5 space-y-2.5 text-sm">
                {userEmail && <li>
                  <Link className="text-white/65 transition hover:text-white" href="/dashboard">
                    Dashboard
                  </Link>
                </li>}
                {userEmail && <li>
                  <Link
                    className="text-white/65 transition hover:text-white"
                    href="/projects/new"
                  >
                    New project
                  </Link>
                </li>}
                {userEmail && <li>
                  <Link className="text-white/65 transition hover:text-white" href="/account/settings">
                    Account settings
                  </Link>
                </li>}
                {!userEmail && <li>
                  <Link className="text-white/65 transition hover:text-white" href="/login">
                    Log in
                  </Link>
                </li>}
                {!userEmail && <li>
                  <Link className="text-white/65 transition hover:text-white" href="/signup">
                    Create account
                  </Link>
                </li>}
              </ul>
            </nav>
            <nav aria-label="Company">
              <p className="text-sm font-bold text-white">Company</p>
              <ul className="mt-2.5 space-y-2.5 text-sm">
                <li>
                  <Link className="text-white/65 transition hover:text-white" href="/">
                    Home
                  </Link>
                </li>
                <li>
                  <Link className="text-white/65 transition hover:text-white" href="/dashboard">
                    Pricing
                  </Link>
                </li>
              </ul>
            </nav>
            <div>
              <p className="text-sm font-bold text-white">Trust note</p>
              <p className="mt-2.5 text-sm leading-6 text-white/65">
                Scopease records agreements and payment status. It does not replace escrow or a contract.
              </p>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} Scopease.</p>
              <p>Built for scope clarity, not payment guarantees.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
