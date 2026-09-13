import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase";
import ScrollToTop from "@/components/scroll-to-top";
import { Settings } from "lucide-react";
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
        <ScrollToTop />
        <header className="sticky top-0 z-40 border-b border-[rgba(23,34,29,.08)] bg-[#f4f0e8]/90 px-3 py-2 backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between rounded-[22px] border border-[rgba(23,34,29,.08)] bg-[#fbf8f2]/80 px-3 shadow-[0_1px_2px_rgba(23,34,29,.04),0_12px_26px_rgba(23,34,29,.06)]">
            <Link href={userEmail ? "/dashboard" : "/"} className="group inline-flex items-center gap-3" aria-label="Scopease home">
              <span aria-hidden className="grid h-9 w-9 place-items-center rounded-2xl border border-[rgba(23,34,29,.12)] bg-white">
                <span className="h-2.5 w-2.5 rounded-full bg-[#315cff]" />
              </span>
              <span className="text-lg font-bold text-[#17221d]">
                Scopease
              </span>
            </Link>
            <nav className="flex items-center gap-2 text-sm" aria-label="Account">
              {userEmail ? (
                <>
                  <Link
                    href="/account/settings"
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-2xl border border-[rgba(23,34,29,.12)] bg-white px-3.5 text-sm font-semibold text-[#17221d] transition hover:border-[#315cff]/40 hover:text-[#315cff]"
                  >
                    <Settings className="h-3.5 w-3.5" /> Settings
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="hidden min-h-10 items-center rounded-2xl bg-[#17221d] px-[18px] text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(23,34,29,.14)] transition hover:bg-[#101613] sm:inline-flex"
                  >
                    Create account
                  </Link>
                  <Link
                    href="/login"
                    className="ml-1 inline-flex min-h-10 items-center rounded-2xl border border-[rgba(23,34,29,.16)] bg-[#fbf8f2] px-[18px] text-[15px] font-semibold text-[#17221d] transition hover:border-[#17221d]"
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
