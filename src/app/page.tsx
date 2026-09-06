import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck,
  FileText,
  LayoutDashboard,
  Link2,
  Lock,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { FadeUp, HeroArt } from "@/components/landing-motion";

export const metadata: Metadata = {
  title: "Scopease — Stop losing money to “just one more thing”",
  description:
    "Lock project scope with one-click client approval, turn extra requests into priced change orders, and invoice only approved work.",
  openGraph: {
    title: "Scopease — Stop losing money to “just one more thing”",
    description:
      "Approval links, change orders, and invoices for freelancers. Lock scope, get paid for every extra.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Scopease — Stop losing money to “just one more thing”",
    description: "Lock scope. Price every extra. Invoice approved work only.",
  },
};

const steps = [
  {
    n: "1",
    title: "Lock scope",
    body: "Write the scope, set the USD price + included revisions, send a no-login approval link.",
  },
  {
    n: "2",
    title: "Client approves",
    body: "One click freezes a timestamped snapshot. Anything after this is quoted separately.",
  },
  {
    n: "3",
    title: "Change orders",
    body: "Every “quick extra” becomes a priced order: +$ and +days, approved or declined with a note.",
  },
  {
    n: "4",
    title: "Invoice",
    body: "One click generates INV-001… from scope + approved changes only. Mark paid, print to PDF.",
  },
];

const features = [
  {
    icon: Link2,
    title: "Approval links that clients actually open",
    body: "Signed 14-day links, no login. Copy a WhatsApp-ready message or mailto nudge in one click.",
  },
  {
    icon: FileCheck,
    title: "Change orders with teeth",
    body: "Extra cost + extra days on every request. Approvals become immutable billable line items.",
  },
  {
    icon: Receipt,
    title: "Invoices from approved work only",
    body: "Auto-numbered INV-001…, GST/tax % field, clean print stylesheet. Razorpay placeholder ready.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard with 5 honest statuses",
    body: "Draft → Awaiting Approval → Active → Ready to Invoice → Completed. Free tier: 1 active project.",
  },
];

const faqs = [
  {
    q: "Do my clients need an account?",
    a: "No. Approval links are signed URLs with 14-day expiry — clients open, read, and approve with one click.",
  },
  {
    q: "What happens when revisions run out?",
    a: "The project flags it and suggests logging a change order, so extra rounds become priced work instead of free work.",
  },
  {
    q: "How do invoices work?",
    a: "One click builds an invoice from the base scope plus approved change orders only. Add tax %, print to PDF, log “Mark as Paid” with who + when.",
  },
  {
    q: "Which currencies and payments?",
    a: "Phase 1 is USD-only. Online payment is a stubbed “Pay via Razorpay (coming in Phase 2)” placeholder — no charges today.",
  },
  {
    q: "What does Pro unlock?",
    a: "Unlimited active projects, custom branding on approvals/invoices, reminders, and payment collection. Early birds lock a $79 lifetime deal.",
  },
];

export default function Landing() {
  return (
    <div className="-mx-4 -mt-8 md:-mt-12">
      {/* HERO */}
      <section className="border-b border-zinc-200 bg-gradient-to-b from-lime-100/70 via-white to-zinc-50">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-12 md:grid-cols-2 md:pb-20 md:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-lime-300 bg-white px-3 py-1 text-xs font-semibold text-lime-800">
              <ShieldCheck className="h-3.5 w-3.5" /> Built for freelancers fighting scope creep
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight text-zinc-950 md:text-6xl">
              Stop losing money to <span className="bg-lime-300 px-1">“just one more thing.”</span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-zinc-600 md:text-lg">
              Scopease locks the original scope with one-click client approval, turns every new
              request into a priced change order, and invoices only approved work.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
              >
                Open dashboard <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/projects/new"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-6 py-3 font-semibold text-zinc-900 transition hover:border-zinc-400 hover:bg-zinc-50 active:scale-[0.98]"
              >
                Create project
              </a>
            </div>
            <p className="mt-3 text-xs text-zinc-500">Free tier · 1 active project · No client login needed</p>
          </div>
          <HeroArt />
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section aria-label="Social proof" className="border-b border-zinc-200 bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-6">
          <FadeUp>
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-zinc-400">
              For designers · developers · writers · video editors · agencies of one
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
              {["“Finally charged for round 6.”", "“Client approved in 4 minutes.”", "“INV-003 paid, zero arguments.”"].map(
                (q) => (
                  <span key={q} className="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-1.5 text-zinc-600">
                    {q}
                  </span>
                )
              )}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section aria-label="How it works" className="bg-zinc-50">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp>
            <p className="text-xs font-semibold uppercase tracking-widest text-lime-700">How it works</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 md:text-4xl">
              Four steps from vague brief to paid invoice
            </h2>
          </FadeUp>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <FadeUp key={s.n} delay={i * 0.06}>
                <div className="h-full rounded-xl border border-zinc-200 bg-white p-5">
                  <p className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 text-sm font-bold text-white">
                    {s.n}
                  </p>
                  <h3 className="mt-3 font-semibold text-zinc-950">{s.title}</h3>
                  <p className="mt-1 text-sm text-zinc-600">{s.body}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section aria-label="Features" className="border-y border-zinc-200 bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp>
            <p className="text-xs font-semibold uppercase tracking-widest text-lime-700">Features</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 md:text-4xl">
              Everything between “yes” and “paid”
            </h2>
          </FadeUp>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {features.map((f, i) => (
              <FadeUp key={f.title} delay={i * 0.05}>
                <div className="flex h-full gap-4 rounded-xl border border-zinc-200 bg-zinc-50/60 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-500 text-zinc-950">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-zinc-950">{f.title}</h3>
                    <p className="mt-1 text-sm text-zinc-600">{f.body}</p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
          <FadeUp className="mt-6">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-lime-300 bg-lime-50 p-4 text-sm text-lime-900">
              <Lock className="h-4 w-4" />
              Frozen snapshots on every approval — the scope text clients signed is saved with a timestamp.
              <BadgeCheck className="h-4 w-4" />
            </div>
          </FadeUp>
        </div>
      </section>

      {/* PRICING */}
      <section aria-label="Pricing" className="bg-zinc-50">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp>
            <p className="text-xs font-semibold uppercase tracking-widest text-lime-700">Pricing</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 md:text-4xl">
              Pays for itself with one captured extra
            </h2>
          </FadeUp>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <FadeUp>
              <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-6">
                <p className="font-semibold text-zinc-950">Free</p>
                <p className="mt-1 text-3xl font-bold text-zinc-950">$0</p>
                <p className="mt-1 text-sm text-zinc-500">For trying Scopease on one project.</p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                  <li>· 1 active project</li>
                  <li>· Approval links + snapshots</li>
                  <li>· Change orders + invoices</li>
                </ul>
                <a href="/projects/new" className="mt-6 rounded-xl border border-zinc-300 px-4 py-2 text-center font-semibold text-zinc-900 transition hover:bg-zinc-50 active:scale-[0.98]">
                  Start free
                </a>
              </div>
            </FadeUp>
            <FadeUp delay={0.06}>
              <div className="relative flex h-full flex-col rounded-2xl border-2 border-zinc-950 bg-white p-6 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.3)]">
                <span className="absolute -top-3 left-6 rounded-full bg-lime-500 px-3 py-0.5 text-xs font-bold text-zinc-950">
                  MOST POPULAR
                </span>
                <p className="font-semibold text-zinc-950">Pro</p>
                <p className="mt-1 text-3xl font-bold text-zinc-950">$15<span className="text-base font-medium text-zinc-500">/mo</span></p>
                <p className="mt-1 text-sm text-zinc-500">$10–19/mo · or $99/yr. Unlimited projects.</p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                  <li>· Unlimited active projects</li>
                  <li>· Reminders + custom branding</li>
                  <li>· Payment collection (Phase 2)</li>
                </ul>
                <a href="/dashboard" className="mt-6 rounded-xl bg-zinc-950 px-4 py-2 text-center font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]">
                  Open dashboard
                </a>
              </div>
            </FadeUp>
            <FadeUp delay={0.12}>
              <div className="flex h-full flex-col rounded-2xl border border-lime-400 bg-lime-50 p-6">
                <p className="font-semibold text-zinc-950">Early-bird lifetime</p>
                <p className="mt-1 text-3xl font-bold text-zinc-950">$79</p>
                <p className="mt-1 text-sm text-lime-900">One-time. Locked forever. Limited seats.</p>
                <ul className="mt-4 space-y-2 text-sm text-lime-950">
                  <li>· Everything in Pro, forever</li>
                  <li>· Founding-member badge</li>
                  <li>· Vote on the roadmap</li>
                </ul>
                <a href="/login" className="mt-6 rounded-xl bg-lime-500 px-4 py-2 text-center font-semibold text-zinc-950 transition hover:bg-lime-400 active:scale-[0.98]">
                  Claim lifetime
                </a>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="FAQ" className="border-t border-zinc-200 bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 md:py-20">
          <FadeUp>
            <h2 className="text-center text-2xl font-bold tracking-tight text-zinc-950 md:text-4xl">Questions, answered</h2>
          </FadeUp>
          <div className="mt-8 space-y-3">
            {faqs.map((f, i) => (
              <FadeUp key={f.q} delay={i * 0.04}>
                <details className="group rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 open:bg-white">
                  <summary className="cursor-pointer list-none font-semibold text-zinc-950 marker:hidden">
                    {f.q}
                  </summary>
                  <p className="mt-2 text-sm text-zinc-600">{f.a}</p>
                </details>
              </FadeUp>
            ))}
          </div>
          <FadeUp className="mt-8 text-center">
            <a href="/projects/new" className="inline-flex items-center gap-2 rounded-xl bg-lime-500 px-6 py-3 font-semibold text-zinc-950 transition hover:bg-lime-400 active:scale-[0.98]">
              <FileText className="h-4 w-4" /> Lock your next scope today
            </a>
          </FadeUp>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-zinc-950 text-zinc-300">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div>
            <p className="flex items-center gap-2 font-bold text-white">
              <span aria-hidden className="h-3.5 w-3.5 rounded-full bg-lime-500" /> Scopease
            </p>
            <p className="mt-2 text-sm text-zinc-400">Lock scope. Price every extra. Invoice approved work only.</p>
          </div>
          <nav aria-label="Product">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Product</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li><a className="hover:text-white" href="/dashboard">Dashboard</a></li>
              <li><a className="hover:text-white" href="/projects/new">New project</a></li>
              <li><a className="hover:text-white" href="/login">Login</a></li>
            </ul>
          </nav>
          <nav aria-label="Company">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Company</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li><a className="hover:text-white" href="/">Home</a></li>
              <li><a className="hover:text-white" href="/dashboard">Pricing</a></li>
            </ul>
          </nav>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Phase 1 notes</p>
            <p className="mt-2 text-sm text-zinc-400">USD-only · Razorpay stubbed · 1 active project on Free</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-zinc-500">
            © {new Date().getFullYear()} Scopease. All scope creep billed.
          </div>
        </div>
      </footer>
    </div>
  );
}
