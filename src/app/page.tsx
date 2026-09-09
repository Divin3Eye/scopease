import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileCheck2,
  FileText,
  ReceiptText,
  Send,
} from "lucide-react";
import { FadeUp } from "@/components/landing-motion";

export const metadata: Metadata = {
  title: "Scopease — Make every project feel certain",
  description: "Approve the scope, price every change, and invoice work with confidence.",
  openGraph: {
    title: "Scopease — Make every project feel certain",
    description: "Approval links, clear change orders, and invoices for independent work.",
    type: "website",
  },
};

const workflow = [
  {
    number: "01",
    title: "Lock the scope",
    copy: "Put the brief, price, and included revisions in one place. Send a signed link your client can approve without logging in.",
    icon: FileText,
    tone: "bg-blue-50 text-iris-pulse",
  },
  {
    number: "02",
    title: "Price the change",
    copy: "Turn the next “quick extra” into a clear choice with its cost and timeline before the work begins.",
    icon: Send,
    tone: "bg-[#fff0ed] text-[#d85b45]",
  },
  {
    number: "03",
    title: "Invoice the yes",
    copy: "Create an invoice from the original scope and approved changes only. The history stays attached.",
    icon: ReceiptText,
    tone: "bg-emerald-50 text-emerald-700",
  },
];

export default function Landing() {
  return (
    <div className="-mx-4 -mt-8 overflow-hidden bg-canvas md:-mt-12">
      <section className="relative isolate overflow-hidden">
        <div aria-hidden className="absolute -right-32 top-20 h-[34rem] w-[34rem] rounded-full bg-blue-100 sm:right-0" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14 lg:pb-24 lg:pt-24">
          <FadeUp>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-iris-pulse">Scopease for independent work</p>
            <h1 className="mt-5 max-w-xl font-display text-[3.4rem] leading-[0.94] tracking-[-0.055em] text-obsidian-ink sm:text-7xl">
              Make every project feel certain.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-fog">
              A clear client process for locking scope, getting extra work approved, and invoicing what was actually agreed.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects/new" className="inline-flex items-center gap-2 rounded-xl bg-iris-pulse px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] transition hover:-translate-y-0.5 hover:bg-blue-700">
                Create a project <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#workflow" className="inline-flex items-center gap-2 rounded-xl border border-obsidian-ink/15 bg-white/70 px-5 py-3 text-sm font-semibold text-obsidian-ink transition hover:border-obsidian-ink">
                See the workflow <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-sm text-fog">
              <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-600" /> No client login</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-600" /> Signed approval history</span>
            </div>
          </FadeUp>
          <FadeUp delay={0.08}><HeroWorkspace /></FadeUp>
        </div>
      </section>

      <section aria-label="Scopease outcomes" className="bg-carbon text-white">
        <div className="mx-auto grid max-w-6xl divide-y divide-white/10 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Proof icon={<FileCheck2 className="h-5 w-5" />} title="Scope approved" copy="A frozen record of the work your client said yes to." />
          <Proof icon={<Send className="h-5 w-5" />} title="Changes priced" copy="Every extra becomes a choice with cost and time." />
          <Proof icon={<ReceiptText className="h-5 w-5" />} title="Invoices ready" copy="Approved work flows into one clean invoice." />
        </div>
      </section>

      <section id="workflow" className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
        <FadeUp className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-iris-pulse">The simple sequence</p>
          <h2 className="mt-4 font-display text-4xl leading-[0.98] tracking-[-0.05em] text-obsidian-ink sm:text-5xl">Clear at every decision point.</h2>
        </FadeUp>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {workflow.map((step, index) => {
            const Icon = step.icon;
            return (
              <FadeUp key={step.number} delay={index * 0.06}>
                <article className="flex h-full flex-col rounded-[1.5rem] border border-obsidian-ink/10 bg-white p-7">
                  <div className="flex items-start justify-between">
                    <span className="font-display text-4xl text-ash">{step.number}</span>
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${step.tone}`}><Icon className="h-5 w-5" /></span>
                  </div>
                  <h3 className="mt-10 text-xl font-semibold tracking-tight text-obsidian-ink">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-fog">{step.copy}</p>
                </article>
              </FadeUp>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 lg:pb-24">
        <FadeUp className="relative isolate overflow-hidden rounded-[2rem] bg-iris-pulse px-6 py-14 text-white sm:px-12 lg:px-16 lg:py-20">
          <div aria-hidden className="absolute -right-16 -top-28 h-[28rem] w-[28rem] rounded-full bg-blue-300/35" />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-4xl leading-[0.97] tracking-[-0.05em] sm:text-6xl">Make the next yes easy.</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-blue-100">Start a project, send a simple approval link, and give every extra a clear place to land.</p>
            <Link href="/projects/new" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-iris-pulse transition hover:-translate-y-0.5 hover:bg-blue-50"><Send className="h-4 w-4" /> Start for free</Link>
          </div>
        </FadeUp>
      </section>
    </div>
  );
}

function Proof({ icon, title, copy }: { icon: React.ReactNode; title: string; copy: string }) {
  return <div className="flex gap-4 py-7 sm:px-7 sm:py-9 first:pl-0 last:pr-0"><span className="mt-0.5 text-blue-300">{icon}</span><div><p className="font-semibold">{title}</p><p className="mt-1 text-sm leading-relaxed text-slate-400">{copy}</p></div></div>;
}

function HeroWorkspace() {
  return (
    <div className="relative mx-auto max-w-xl py-5 sm:py-10">
      <div className="pointer-events-none absolute -left-20 -top-8 hidden h-[30rem] w-72 lg:block" aria-hidden>
        <Image
          src="/images/scopease-approval-illustration-v1.png"
          alt=""
          width={1536}
          height={2048}
          className="h-full w-full object-contain object-left-top"
          sizes="288px"
          priority
        />
      </div>
      <div aria-hidden className="absolute inset-4 rounded-[2.5rem] bg-blue-200/80 rotate-[-7deg]" />
      <div className="relative rotate-[2deg] rounded-[2rem] bg-carbon p-3 shadow-[0_30px_60px_rgba(15,23,42,0.25)] sm:p-5">
        <div className="rounded-[1.45rem] bg-[#16233a] p-4 text-white sm:p-5">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[11px] font-bold tracking-[0.16em] text-slate-400">PROJECT</p><p className="mt-1 font-semibold">Willow Studio website</p></div><span className="text-xs font-semibold text-amber-300">Awaiting approval</span></div>
          <div className="mt-5 rounded-2xl bg-white p-4 text-obsidian-ink"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold">Original scope</p><p className="mt-1 text-xs text-fog">Five pages · Copy · Two revisions</p></div><FileCheck2 className="h-5 w-5 text-emerald-600" /></div><div className="mt-4 flex items-center justify-between border-t border-obsidian-ink/10 pt-3 text-sm"><span className="text-fog">Project total</span><span className="font-semibold">$1,500.00</span></div></div>
          <div className="mt-3 rounded-2xl bg-[#0b1220] p-4 ring-1 ring-white/10"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">Add a blog</p><p className="mt-1 text-xs text-slate-400">Change order sent to client · pending decision</p></div><span className="text-sm font-semibold text-[#ff9b88]">+$200 · +2d</span></div></div>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-4 text-sm"><span className="inline-flex items-center gap-2 text-slate-300"><ReceiptText className="h-4 w-4 text-blue-300" /> INV-001 ready</span><span className="font-semibold">$1,700</span></div>
        </div>
      </div>
    </div>
  );
}
