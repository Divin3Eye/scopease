import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileCheck2, LockKeyhole, ReceiptText, ShieldCheck } from "lucide-react";
import FadeContent from "@/components/FadeContent";

export const metadata: Metadata = {
  title: "Scopease — approvals you can build work around",
  description: "Turn scope, change orders, and payment into one clear record for every client project.",
};

const steps = [
  ["01", "Write the agreement", "Set the scope, price, and included revisions in one place."],
  ["02", "Get a clear yes", "Your client reviews the exact work before anything moves forward."],
  ["03", "Bill what was approved", "Approved scope and changes become a clean, defensible record."],
];

export default function Landing() {
  return (
    <div className="-mx-4 -mt-8 overflow-hidden bg-[#f7f8fa] md:-mt-12">
      <section className="relative border-b border-slate-200 bg-[#f7f8fa]">
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[#2457e6] via-[#6d8cff] to-[#ff8d6b]" />
        <div className="mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-20 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-20 lg:pb-28 lg:pt-28">
          <FadeContent className="max-w-xl" blur duration={850}>
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#2457e6]"><span className="h-2 w-2 rounded-full bg-[#2457e6]" /> Scope control for independent work</div>
            <h1 className="mt-6 font-display text-[3.65rem] leading-[0.92] tracking-[-0.065em] text-[#101828] sm:text-[5.7rem]">Make the next yes easy.</h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-slate-600">Scopease gives freelancers a calm, professional record of what was agreed, what changed, and what can be invoiced.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3"><Link href="/projects/new" className="inline-flex items-center gap-2 rounded-full bg-[#101828] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-[#2457e6]">Create a project <ArrowRight className="h-4 w-4" /></Link><Link href="#how-it-works" className="rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#101828] transition hover:border-slate-500">See how it works</Link></div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500"><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Client-ready links</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Approval history</span><span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Invoice proof</span></div>
          </FadeContent>
          <FadeContent className="relative" delay={120} duration={950} blur>
            <div className="absolute -left-8 -top-10 hidden h-56 w-56 rounded-full bg-[#dce5ff] blur-3xl lg:block" />
            <div className="relative rounded-[2rem] border border-slate-200 bg-white p-3 shadow-[0_30px_90px_rgba(16,24,40,0.14)] sm:p-5">
              <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-4"><div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2457e6]">Approval record</p><h2 className="mt-1 text-lg font-semibold text-[#101828]">Willow Studio website</h2></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">Awaiting approval</span></div>
              <div className="grid gap-5 p-2 pt-5 sm:grid-cols-[1fr_0.82fr] sm:p-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Original scope</p><p className="mt-3 text-xl font-semibold tracking-tight text-[#101828]">Five-page marketing site</p><p className="mt-2 text-sm leading-6 text-slate-500">Copy, responsive build, analytics, and two included revisions.</p><div className="mt-7 space-y-3 text-sm text-slate-600"><p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Client identity verified</p><p className="flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-[#2457e6]" /> Scope version locked</p></div></div><div className="rounded-2xl bg-[#101828] p-5 text-white"><p className="text-xs uppercase tracking-[0.16em] text-slate-400">Project total</p><p className="mt-3 text-4xl font-semibold tracking-[-0.05em]">$1,500</p><p className="mt-1 text-sm text-slate-400">USD · 2 revisions</p><div className="mt-10 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300"><FileCheck2 className="mb-3 h-5 w-5 text-[#9fb3ff]" /><p>One record for the agreement, approval, and invoice.</p></div></div></div>
              <div className="flex items-center justify-between border-t border-slate-100 px-2 pt-4 text-xs text-slate-400 sm:px-5"><span>Sent from Scopease</span><span className="inline-flex items-center gap-1.5"><ReceiptText className="h-3.5 w-3.5" /> Built for clear work</span></div>
            </div>
          </FadeContent>
        </div>
      </section>
      <section className="bg-[#101828] text-white"><div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:grid-cols-3"><div><p className="text-3xl font-semibold tracking-tight">One source</p><p className="mt-1 text-sm text-slate-400">for every decision</p></div><div><p className="text-3xl font-semibold tracking-tight">Zero guesswork</p><p className="mt-1 text-sm text-slate-400">about what gets billed</p></div><div><p className="text-3xl font-semibold tracking-tight">More confidence</p><p className="mt-1 text-sm text-slate-400">on both sides of the work</p></div></div></section>
      <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-20 lg:py-28"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#2457e6]">A better handoff</p><h2 className="mt-4 font-display text-4xl leading-none tracking-[-0.055em] text-[#101828] sm:text-6xl">Less explaining. More moving forward.</h2></div><ol className="mt-14 grid gap-8 md:grid-cols-3 md:gap-12">{steps.map(([number, title, copy]) => <li key={number} className="border-t-2 border-[#101828] pt-5"><span className="text-sm font-bold text-[#2457e6]">{number}</span><h3 className="mt-9 text-xl font-semibold tracking-tight text-[#101828]">{title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{copy}</p></li>)}</ol></section>
      <section className="mx-auto max-w-6xl px-5 pb-20 lg:pb-28"><div className="relative overflow-hidden rounded-[2rem] bg-[#2457e6] px-7 py-14 text-white sm:px-12 lg:px-16"><div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[36px] border-white/10" /><div className="relative max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-100">Ready when the brief is</p><h2 className="mt-5 font-display text-4xl leading-none tracking-[-0.05em] sm:text-6xl">Put a clear record behind your next project.</h2><p className="mt-5 max-w-lg text-lg leading-7 text-blue-100">Create the scope once. Let the work get easier from there.</p><Link href="/projects/new" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#2457e6] transition hover:bg-blue-50">Start a project <ArrowRight className="h-4 w-4" /></Link></div></div></section>
    </div>
  );
}
