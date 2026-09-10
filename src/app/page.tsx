import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, FileCheck2, ReceiptText, Send } from "lucide-react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured, supabaseServer } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Scopease — Make every project feel certain",
  description: "A clear record of scope, approvals, changes, and invoices for independent work.",
  openGraph: {
    title: "Scopease — Make every project feel certain",
    description: "A clear record of scope, approvals, changes, and invoices for independent work.",
    type: "website",
  },
};

const steps = [
  ["01", "Lock the agreement", "Set the scope, price, and included revisions. Your client approves from one signed link."],
  ["02", "Price the change", "Every new ask carries its cost and timeline before it becomes part of the work."],
  ["03", "Invoice with proof", "The original scope and approved changes become one clean invoice."],
];

export default function Landing() {
  return <LandingWithSession />;
}

async function LandingWithSession() {
  if (isSupabaseConfigured()) {
    const sb = await supabaseServer();
    const { data: { user } } = await sb.auth.getUser();
    if (user) redirect("/dashboard");
  }
  return (
    <div className="-mx-4 -mt-8 overflow-hidden bg-canvas md:-mt-12">
      <section className="relative isolate">
        <div aria-hidden className="absolute right-[-12rem] top-10 h-[34rem] w-[34rem] rounded-full bg-blue-100" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-16 lg:grid-cols-[0.84fr_1.16fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-iris-pulse">Scopease for independent work</p>
            <h1 className="mt-5 max-w-xl font-display text-[3.4rem] leading-[0.94] tracking-[-0.055em] text-obsidian-ink sm:text-7xl">
              Make every project feel certain.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-fog">
              Scopease gives every agreement a clear record—so scope, changes, and payment never rely on memory or awkward messages.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects/new" className="inline-flex items-center gap-2 rounded-xl bg-iris-pulse px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
                Create a project <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#workflow" className="inline-flex items-center gap-2 rounded-xl border border-obsidian-ink/15 bg-white px-5 py-3 text-sm font-semibold text-obsidian-ink transition hover:border-obsidian-ink">
                See the process <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <AgreementReceipt />
        </div>
      </section>

      <section className="bg-carbon text-white">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center text-sm font-medium tracking-[0.01em] text-slate-200">
          No client login <span className="mx-3 text-blue-300">·</span> Signed approval history <span className="mx-3 text-blue-300">·</span> Approved work only
        </div>
      </section>

      <section id="workflow" className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-iris-pulse">A clean sequence</p>
          <h2 className="mt-4 font-display text-4xl leading-[0.98] tracking-[-0.05em] text-obsidian-ink sm:text-5xl">A process your client can understand in seconds.</h2>
        </div>
        <ol className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
          <div aria-hidden className="absolute left-0 right-0 top-5 hidden h-px bg-obsidian-ink/15 md:block" />
          {steps.map(([number, title, copy]) => (
            <li key={number} className="relative border-l border-obsidian-ink/15 pl-5 md:border-l-0 md:pl-0">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-canvas font-display text-lg text-obsidian-ink md:border md:border-obsidian-ink/15">{number}</span>
              <h3 className="mt-7 text-xl font-semibold tracking-tight text-obsidian-ink">{title}</h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-fog">{copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 lg:pb-24">
        <div className="rounded-3xl bg-iris-pulse px-7 py-14 text-white sm:px-12 lg:px-16 lg:py-20">
          <div className="max-w-2xl border-l border-white/45 pl-5 sm:pl-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-100">Start with one clear agreement</p>
            <h2 className="mt-5 font-display text-4xl leading-[0.97] tracking-[-0.05em] sm:text-6xl">Make the next yes easy.</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-blue-100">Write the scope, send the link, and keep the proof with the project.</p>
            <Link href="/projects/new" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-iris-pulse transition hover:bg-blue-50"><Send className="h-4 w-4" /> Start for free</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function AgreementReceipt() {
  return (
    <div className="relative mx-auto w-full max-w-xl py-4 lg:py-8">
      <div className="pointer-events-none absolute -left-12 -top-10 hidden h-[29rem] w-72 lg:block" aria-hidden>
        <Image
          src="/images/scopease-approval-illustration-v1.png"
          alt=""
          width={1536}
          height={2048}
          sizes="288px"
          priority
          className="h-full w-full object-contain object-left-top"
        />
      </div>
      <article className="relative rounded-3xl border border-obsidian-ink/15 bg-white p-5 shadow-[0_24px_60px_rgba(15,23,42,0.10)] sm:p-7">
        <header className="flex items-start justify-between border-b border-obsidian-ink/10 pb-5">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-iris-pulse">Approval record</p><h2 className="mt-2 text-lg font-semibold tracking-tight text-obsidian-ink">Willow Studio website</h2></div>
          <p className="text-right text-xs leading-relaxed text-fog">Project #001<br />Created today</p>
        </header>
        <section className="border-b border-obsidian-ink/10 py-5">
          <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold text-obsidian-ink">Original scope</p><p className="mt-1 text-xs text-fog">Five pages · Copy · Two revisions</p></div><FileCheck2 className="h-5 w-5 shrink-0 text-emerald-600" /></div>
          <div className="mt-4 flex items-center justify-between text-sm"><span className="text-fog">Project total</span><span className="font-semibold text-obsidian-ink">$1,500.00</span></div>
        </section>
        <section className="border-b border-obsidian-ink/10 py-5">
          <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold text-obsidian-ink">Signed approval</p><p className="mt-1 text-xs text-fog">Client approval timestamp saved</p></div><span className="text-sm font-semibold text-emerald-700">Approved</span></div>
        </section>
        <section className="border-b border-obsidian-ink/10 py-5">
          <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold text-obsidian-ink">Add a blog</p><p className="mt-1 text-xs text-fog">Approved change · +2 days</p></div><span className="text-sm font-semibold text-[#d85b45]">+$200.00</span></div>
        </section>
        <footer className="flex items-center justify-between pt-5"><span className="inline-flex items-center gap-2 text-sm font-medium text-obsidian-ink"><ReceiptText className="h-4 w-4 text-iris-pulse" /> Invoice ready</span><span className="text-lg font-semibold tracking-tight text-obsidian-ink">$1,700.00</span></footer>
      </article>
      <p className="relative mt-4 text-center text-xs text-fog">A single record of what was agreed, changed, and billed.</p>
    </div>
  );
}
