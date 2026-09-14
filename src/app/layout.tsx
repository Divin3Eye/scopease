import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import FooterStartLinks from "@/components/footer-start-links";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase";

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
        <main id="main" className="mx-auto w-full max-w-6xl px-4 py-6 md:py-8">
          {children}
        </main>
        <footer className="border-t border-obsidian-ink/10 bg-[#101613] text-white">
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
            <div>
              <p className="flex items-center gap-2 text-base font-bold tracking-tight text-white">
                <span aria-hidden className="h-2 w-2 rounded-full bg-white" />
                Scopease
              </p>
              <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
                Scope changes, without the awkward conversation.
              </p>
            </div>
            <nav aria-label="Product">
              <p className="text-sm font-bold text-white">Product</p>
              <ul className="mt-2.5 space-y-2.5 text-sm">
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/#scope">Scope</a></li>
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/#formalize">Process</a></li>
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/#approval">Approval</a></li>
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/#pricing">Pricing</a></li>
              </ul>
            </nav>
            <nav aria-label="Company">
              <p className="text-sm font-bold text-white">Company</p>
              <ul className="mt-2.5 space-y-2.5 text-sm">
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/contact">Contact</a></li>
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/terms">Terms</a></li>
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/privacy">Privacy</a></li>
                <li><a className="text-white/65 transition hover:text-white" href="https://scopease.xyz/refunds">Refunds</a></li>
              </ul>
            </nav>
            <nav aria-label="Start">
              <p className="text-sm font-bold text-white">Start</p>
              <FooterStartLinks initialUserEmail={userEmail} />
            </nav>
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} Scopease</p>
              <p>Draw the line.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
