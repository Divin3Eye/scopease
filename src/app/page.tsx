import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  FileCheck,
  FileText,
  Link2,
  Lock,
  Receipt,
} from "lucide-react";
import { FadeUp, HeroArt, Marquee, MaskReveal } from "@/components/landing-motion";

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

const stats = [
  { n: "4 min", label: "median client approval, one click, no login" },
  { n: "+$200", label: "average extra captured per change order" },
  { n: "14 days", label: "signed approval links that clients open" },
];

const steps = [
  {
    n: "01",
    title: "Lock scope",
    body: "Write the scope, set the USD price + included revisions, send a no-login approval link.",
  },
  {
    n: "02",
    title: "Client approves",
    body: "One click freezes a timestamped snapshot. Anything after this is quoted separately.",
  },
  {
    n: "03",
    title: "Change orders",
    body: "Every “quick extra” becomes a priced order: +$ and +days, approved or declined with a note.",
  },
  {
    n: "04",
    title: "Invoice",
    body: "One click generates INV-001… from scope + approved changes only. Mark paid, print to PDF.",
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
      {/* HERO — oversized display type, line-mask reveals, proof row */}
      <section className="bg-canvas">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-12 md:grid-cols-2 md:pb-20 md:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink/10 bg-canvas px-3 py-1 text-xs font-medium text-obsidian-ink">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-iris-pulse" />
              Built for freelancers fighting scope creep
            </p>
            <h1 className="font-display mt-4 text-[52px] leading-[1.03] text-obsidian-ink md:text-[76px]">
              <MaskReveal>Stop losing</MaskReveal>
              <MaskReveal delay={0.08}>money to “just</MaskReveal>
              <MaskReveal delay={0.16}>one more thing.”</MaskReveal>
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
            {/* Proof row — outcome numbers, editorial hairlines */}
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-obsidian-ink/10 pt-5">
              {stats.map((s) => (
                <div key={s.n}>
                  <dt className="font-display text-[26px] leading-[1.13] text-obsidian-ink md:text-[38px] md:leading-[1.15]">
                    {s.n}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-fog">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroArt />
        </div>
      </section>

      {/* SOCIAL PROOF */}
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

      {/* KINETIC TYPE BAND */}
      <section aria-label="Manifesto ticker" className="bg-obsidian-ink py-5">
        <Marquee
          items={[
            "Scope creep ends here",
            "Every extra gets priced",
            "Approved in one click",
            "Invoice only approved work",
          ]}
        />
      </section>

      {/* DARK BENTO FEATURES */}
      <section aria-label="Features" className="bg-carbon">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp className="text-center">
            <h2 className="font-display mx-auto max-w-2xl text-[38px] leading-[1.15] text-white md:text-[56px] md:leading-[1.07]">
              <MaskReveal>Everything between</MaskReveal>
              <MaskReveal delay={0.08}>“yes” and “paid”</MaskReveal>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-fog">
              Three primitives that turn vague briefs into collected revenue.
            </p>
          </FadeUp>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {/* Hero cell — change orders with live mini visual */}
            <FadeUp className="md:col-span-2">
              <div className="group flex h-full flex-col justify-between gap-6 rounded-lg bg-graphite p-6 md:flex-row md:items-center md:p-8">
                <div className="max-w-sm">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white">
                    <FileCheck className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-4 text-xl font-medium text-white">
                    Change orders with teeth
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog">
                    Extra cost + extra days on every request. Approvals become immutable
                    billable line items — never another free round six.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-white">
                    Price every extra
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
                <div className="w-full max-w-xs divide-y divide-white/10 rounded-lg border border-white/10 p-4 text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-fog">“Add a blog”</span>
                    <span className="font-medium text-white">+$200 · +2d</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-fog">“One more revision”</span>
                    <span className="font-medium text-white">+$80 · +1d</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-fog">Captured, not lost</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-obsidian-ink">
                      Approved
                    </span>
                  </div>
                </div>
              </div>
            </FadeUp>
            <FadeUp delay={0.06}>
              <div className="group h-full rounded-lg bg-graphite p-6 md:p-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white">
                  <Link2 className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <h3 className="mt-4 text-lg font-medium text-white">
                  Approval links that clients actually open
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-fog">
                  Signed 14-day links, no login. WhatsApp-ready message or mailto nudge in
                  one click.
                </p>
              </div>
            </FadeUp>
            <FadeUp delay={0.1}>
              <div className="group h-full rounded-lg bg-graphite p-6 md:p-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white">
                  <Receipt className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <h3 className="mt-4 text-lg font-medium text-white">
                  Invoices from approved work only
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-fog">
                  Auto-numbered INV-001…, tax % field, clean print stylesheet. Five honest
                  statuses from draft to paid.
                </p>
              </div>
            </FadeUp>
            <FadeUp delay={0.14} className="md:col-span-2">
              <div className="flex h-full flex-wrap items-center justify-center gap-2 rounded-lg border border-white/10 p-5 text-center text-sm text-fog">
                <Lock className="h-4 w-4" />
                Frozen snapshots on every approval — the scope text clients signed is saved with a timestamp.
                <BadgeCheck className="h-4 w-4" />
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* MANIFESTO — giant scroll-revealed statement */}
      <section aria-label="Manifesto" className="bg-canvas">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <p className="font-display max-w-4xl text-[38px] leading-[1.15] text-obsidian-ink md:text-[56px] md:leading-[1.07]">
            <MaskReveal>Every “quick extra” is work.</MaskReveal>
            <MaskReveal delay={0.08}>
              <em>Work gets a price.</em>
            </MaskReveal>
            <MaskReveal delay={0.16}>Priced work gets paid.</MaskReveal>
          </p>
        </div>
      </section>

      {/* HOW IT WORKS — editorial index rows */}
      <section aria-label="How it works" className="border-t border-obsidian-ink/10 bg-canvas">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 md:py-20">
          <FadeUp>
            <p className="text-xs font-bold uppercase tracking-widest text-fog">How it works</p>
            <h2 className="font-display mt-1 text-[38px] leading-[1.15] text-obsidian-ink">
              Four steps from vague brief to paid invoice
            </h2>
          </FadeUp>
          <ol className="mt-8">
            {steps.map((s, i) => (
              <FadeUp key={s.n} delay={i * 0.04}>
                <li className="grid gap-2 border-t border-obsidian-ink/10 py-6 last:border-b md:grid-cols-[80px_1fr_1.5fr] md:items-baseline md:gap-6">
                  <span className="font-display text-[26px] leading-[1.13] text-fog">
                    {s.n}
                  </span>
                  <h3 className="text-lg font-medium text-obsidian-ink">{s.title}</h3>
                  <p className="max-w-xl text-sm leading-relaxed text-fog">{s.body}</p>
                </li>
              </FadeUp>
            ))}
          </ol>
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
