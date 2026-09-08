import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck,
  FileText,
  Link2,
  Lock,
  Receipt,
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
    body: "Auto-numbered INV-001…, tax % field, clean print stylesheet. Five honest statuses from draft to paid.",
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
      {/* HERO — two-column split, editorial serif left, product mockup right */}
      <section className="bg-canvas">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-12 md:grid-cols-2 md:pb-20 md:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink/10 bg-canvas px-3 py-1 text-xs font-medium text-obsidian-ink">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-iris-pulse" />
              Built for freelancers fighting scope creep
            </p>
            <h1 className="font-display mt-4 text-[52px] leading-[1.07] text-obsidian-ink md:text-[56px]">
              Stop losing money to “just one more thing.”
            </h1>
            <p className="mt-4 max-w-lg text-lg text-fog">
              Scopease locks the original scope with one-click client approval, turns every new
              request into a priced change order, and invoices only approved work.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-obsidian-ink px-5 py-3 text-[15px] font-medium text-white transition hover:bg-carbon"
              >
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="/projects/new"
                className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink bg-transparent px-5 py-3 text-[15px] font-medium text-obsidian-ink transition hover:bg-obsidian-ink hover:text-white"
              >
                Talk to sales
              </a>
            </div>
            <p className="mt-3 text-xs text-fog">
              Free tier · 1 active project · No client login needed
            </p>
          </div>
          <HeroArt />
        </div>
      </section>

      {/* LOGO STRIP */}
      <section aria-label="Social proof" className="border-y border-obsidian-ink/10 bg-canvas">
        <div className="mx-auto w-full max-w-6xl px-4 py-6">
          <FadeUp>
            <p className="text-center text-xs font-bold uppercase tracking-widest text-fog">
              For designers · developers · writers · video editors · agencies of one
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
              {["“Finally charged for round 6.”", "“Client approved in 4 minutes.”", "“INV-003 paid, zero arguments.”"].map(
                (q) => (
                  <span
                    key={q}
                    className="rounded-full border border-obsidian-ink/10 px-4 py-1.5 text-fog"
                  >
                    {q}
                  </span>
                )
              )}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* DARK FEATURE BAND */}
      <section aria-label="Features" className="bg-carbon">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp className="text-center">
            <h2 className="font-display mx-auto max-w-2xl text-[38px] leading-[1.15] text-white">
              Everything between “yes” and “paid”
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-fog">
              Three primitives that turn vague briefs into collected revenue.
            </p>
          </FadeUp>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {features.map((f, i) => (
              <FadeUp key={f.title} delay={i * 0.06}>
                <div className="h-full rounded-lg bg-graphite p-6 md:p-8">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white">
                    <f.icon className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-4 text-lg font-medium text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog">{f.body}</p>
                </div>
              </FadeUp>
            ))}
          </div>
          <FadeUp className="mt-6">
            <div className="flex flex-wrap items-center justify-center gap-2 text-center text-sm text-fog">
              <Lock className="h-4 w-4" />
              Frozen snapshots on every approval — the scope text clients signed is saved with a timestamp.
              <BadgeCheck className="h-4 w-4" />
            </div>
          </FadeUp>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section aria-label="How it works" className="bg-canvas">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp>
            <p className="text-xs font-bold uppercase tracking-widest text-fog">How it works</p>
            <h2 className="font-display mt-1 text-[38px] leading-[1.15] text-obsidian-ink">
              Four steps from vague brief to paid invoice
            </h2>
          </FadeUp>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <FadeUp key={s.n} delay={i * 0.06}>
                <div className="h-full rounded-lg border border-obsidian-ink/10 bg-canvas p-6">
                  <p className="font-display text-[26px] leading-[1.13] text-obsidian-ink">
                    {s.n}
                  </p>
                  <h3 className="mt-3 font-medium text-obsidian-ink">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-fog">{s.body}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section aria-label="Pricing" className="border-t border-obsidian-ink/10 bg-canvas">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp>
            <p className="text-xs font-bold uppercase tracking-widest text-fog">Pricing</p>
            <h2 className="font-display mt-1 text-[38px] leading-[1.15] text-obsidian-ink">
              Pays for itself with one captured extra
            </h2>
          </FadeUp>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <FadeUp>
              <div className="flex h-full flex-col rounded-lg border border-obsidian-ink/10 bg-canvas p-6">
                <p className="font-medium text-obsidian-ink">Free</p>
                <p className="font-display mt-1 text-[38px] leading-[1.15] text-obsidian-ink">$0</p>
                <p className="mt-1 text-sm text-fog">For trying Scopease on one project.</p>
                <ul className="mt-4 space-y-2 text-sm text-fog">
                  <li>· 1 active project</li>
                  <li>· Approval links + snapshots</li>
                  <li>· Change orders + invoices</li>
                </ul>
                <a
                  href="/projects/new"
                  className="mt-6 rounded-full border border-obsidian-ink px-4 py-2 text-center text-[15px] font-medium text-obsidian-ink transition hover:bg-obsidian-ink hover:text-white"
                >
                  Start free
                </a>
              </div>
            </FadeUp>
            <FadeUp delay={0.06}>
              <div className="relative flex h-full flex-col rounded-lg border border-obsidian-ink bg-canvas p-6">
                <span className="absolute -top-3 left-6 rounded-full bg-obsidian-ink px-3 py-0.5 text-xs font-bold text-white">
                  MOST POPULAR
                </span>
                <p className="font-medium text-obsidian-ink">Pro</p>
                <p className="font-display mt-1 text-[38px] leading-[1.15] text-obsidian-ink">
                  $15<span className="font-sans text-base font-normal text-fog">/mo</span>
                </p>
                <p className="mt-1 text-sm text-fog">$10–19/mo · or $99/yr. Unlimited projects.</p>
                <ul className="mt-4 space-y-2 text-sm text-fog">
                  <li>· Unlimited active projects</li>
                  <li>· Reminders + custom branding</li>
                  <li>· Payment collection (Phase 2)</li>
                </ul>
                <a
                  href="/dashboard"
                  className="mt-6 rounded-full bg-obsidian-ink px-4 py-2 text-center text-[15px] font-medium text-white transition hover:bg-carbon"
                >
                  Open dashboard
                </a>
              </div>
            </FadeUp>
            <FadeUp delay={0.12}>
              <div className="flex h-full flex-col rounded-lg border border-iris-pulse/40 bg-canvas p-6">
                <p className="font-medium text-obsidian-ink">Early-bird lifetime</p>
                <p className="font-display mt-1 text-[38px] leading-[1.15] text-obsidian-ink">$79</p>
                <p className="mt-1 text-sm text-fog">One-time. Locked forever. Limited seats.</p>
                <ul className="mt-4 space-y-2 text-sm text-fog">
                  <li>· Everything in Pro, forever</li>
                  <li>· Founding-member badge</li>
                  <li>· Vote on the roadmap</li>
                </ul>
                <a
                  href="/login"
                  className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-full bg-obsidian-ink px-4 py-2 text-center text-[15px] font-medium text-white transition hover:bg-carbon"
                >
                  Claim lifetime <span aria-hidden>→</span>
                </a>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="FAQ" className="border-t border-obsidian-ink/10 bg-canvas">
        <div className="mx-auto w-full max-w-3xl px-4 py-14 md:py-20">
          <FadeUp>
            <h2 className="font-display text-center text-[38px] leading-[1.15] text-obsidian-ink">
              Questions, answered
            </h2>
          </FadeUp>
          <div className="mt-8 space-y-3">
            {faqs.map((f, i) => (
              <FadeUp key={f.q} delay={i * 0.04}>
                <details className="group rounded-lg border border-obsidian-ink/10 bg-canvas p-4">
                  <summary className="cursor-pointer list-none font-medium text-obsidian-ink marker:hidden">
                    {f.q}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-fog">{f.a}</p>
                </details>
              </FadeUp>
            ))}
          </div>
          <FadeUp className="mt-8 text-center">
            <a
              href="/projects/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-obsidian-ink px-5 py-3 text-[15px] font-medium text-white transition hover:bg-carbon"
            >
              <FileText className="h-4 w-4" /> Lock your next scope today
            </a>
          </FadeUp>
        </div>
      </section>
    </div>
  );
}
