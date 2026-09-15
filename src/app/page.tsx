import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileCheck2, LockKeyhole, ReceiptText } from "lucide-react";
import { FadeUp, HeroArt } from "@/components/landing-motion";

const siteUrl = "https://www.scopease.xyz";

export const metadata: Metadata = {
  title: "Freelance scope creep software | Scopease",
  description:
    "Scopease helps freelancers lock project scope, price change orders, and invoice only approved work with a simple client approval link.",
  alternates: { canonical: siteUrl },
  openGraph: {
    title: "Freelance scope creep software | Scopease",
    description:
      "Lock the project scope, turn extra requests into priced change orders, and invoice only approved work.",
    url: siteUrl,
    type: "website",
    images: [{ url: `${siteUrl}/images/scopease-approval-illustration-v1.png`, alt: "Scopease project approval and invoice workflow" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Freelance scope creep software | Scopease",
    description: "Lock scope, price changes, and invoice approved work without awkward conversations.",
    images: [`${siteUrl}/images/scopease-approval-illustration-v1.png`],
  },
};

const faqs = [
  { question: "What is freelance scope creep software?", answer: "Freelance scope creep software helps you document the original agreement, get client approval, price new requests, and keep invoices tied to approved work. Scopease is built specifically for that workflow." },
  { question: "How does Scopease help prevent scope creep?", answer: "Scopease gives the client a clear approval link for the original scope. When a new request arrives, you can turn it into a change order with a price and timeline impact before doing the extra work." },
  { question: "Does my client need to create an account?", answer: "Clients can review the approval link first and then verify their email to approve, decline, or request a change. This keeps the process secure without making the client learn a complicated project-management tool." },
  { question: "Can Scopease create invoices?", answer: "Yes. Scopease generates invoices from the original scope and approved change orders, so your invoice reflects the work both sides agreed to. Payment processing and payment status can be connected separately." },
  { question: "Is Scopease a contract or escrow service?", answer: "No. Scopease is a scope management and invoicing workflow. It keeps a useful record of agreements and decisions, but it does not guarantee payment, replace a contract, or hold money in escrow." },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <header className="flex items-center justify-between border-b border-obsidian-ink/10 pb-5">
        <Link href="/" className="flex items-center gap-2 text-base font-bold tracking-tight" aria-label="Scopease home"><span aria-hidden className="h-2.5 w-2.5 rounded-full bg-iris-pulse" />Scopease</Link>
        <nav className="flex items-center gap-4 text-sm" aria-label="Main navigation">
          <a href="#how-it-works" className="hidden text-fog transition hover:text-obsidian-ink sm:inline">How it works</a>
          <a href="#faq" className="rounded-full border border-obsidian-ink/10 px-3.5 py-2 font-medium text-fog transition hover:border-obsidian-ink hover:text-obsidian-ink">FAQ</a>
          <Link href="/login" className="rounded-full border border-obsidian-ink px-4 py-2 font-medium transition hover:bg-obsidian-ink hover:text-white">Log in</Link>
        </nav>
      </header>

      <main>
        <section className="grid items-center gap-14 py-16 md:grid-cols-[0.95fr_1.05fr] md:py-24" aria-labelledby="hero-title">
          <FadeUp className="max-w-xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-iris-pulse">Freelance scope creep software</p>
            <h1 id="hero-title" className="font-display text-5xl leading-[1.04] text-obsidian-ink sm:text-6xl">Keep the work clear. Keep the money attached.</h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-fog">Scope creep turns a profitable project into unpaid work and makes every extra-cost conversation feel personal. Scopease gives freelancers a calm, professional way to lock the original scope, price what changes, and bill only what the client approved.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3"><Link href="/signup" className="inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-5 py-3.5 text-[15px] font-medium text-white transition hover:bg-carbon">Start protecting your scope <ArrowRight className="h-4 w-4" /></Link><a href="#how-it-works" className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink px-5 py-3.5 text-[15px] font-medium transition hover:bg-obsidian-ink hover:text-white">See how it works</a></div>
            <p className="mt-5 text-sm text-fog">Made for solo freelancers and small agencies. No project-management bloat.</p>
          </FadeUp>
          <FadeUp delay={0.12}><HeroArt /></FadeUp>
        </section>

        <section className="-mx-4 bg-carbon px-4 py-16 text-white md:py-20" aria-label="Scopease promise"><div className="mx-auto max-w-6xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-white/55">A better record of the work</p><h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight sm:text-5xl">No more scrolling through WhatsApp to prove what was agreed.</h2><div className="mt-12 grid gap-8 md:grid-cols-3"><Proof icon={<LockKeyhole />} title="Scope locked" text="Put the original deliverables, price, and revision terms in one client-readable approval link." /><Proof icon={<FileCheck2 />} title="Changes priced" text="Turn “can you also…” into a change order with a clear cost and timeline impact." /><Proof icon={<ReceiptText />} title="Invoices ready" text="Generate a clean invoice from the base scope and approved extra work only." /></div></div></section>

        <section id="how-it-works" className="py-16 md:py-24" aria-labelledby="workflow-title"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-iris-pulse">A simple workflow</p><h2 id="workflow-title" className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Professional boundaries without the awkwardness.</h2><p className="mt-5 text-lg leading-8 text-fog">Scopease gives both sides the same source of truth. Clients know what they are approving. Freelancers know what they are being paid to deliver.</p></div><div className="mt-12 grid gap-4 md:grid-cols-3"><Step number="01" title="Write the agreement" text="Add the client, project scope, price, revision allowance, and expected timeline." /><Step number="02" title="Send for approval" text="Share a secure client approval link. Once approved, the record is saved for future reference." /><Step number="03" title="Handle what changes" text="Price new requests before you start, then invoice from the work that is actually approved." /></div></section>

        <section className="rounded-lg bg-iris-pulse px-6 py-12 text-white md:px-12 md:py-16"><h2 className="max-w-2xl font-display text-4xl leading-tight sm:text-5xl">Stop defending your invoice. Build the proof as you work.</h2><p className="mt-5 max-w-xl text-base leading-7 text-white/80">Scopease is the freelance change order tool for people who want clearer projects, easier client decisions, and fewer unpaid extras.</p><Link href="/signup" className="mt-8 inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-5 py-3.5 text-[15px] font-medium text-white transition hover:bg-carbon">Create your free account <ArrowRight className="h-4 w-4" /></Link></section>

        <section id="faq" className="py-16 md:py-24" aria-labelledby="faq-title"><p className="text-xs font-bold uppercase tracking-[0.16em] text-iris-pulse">Answers for freelancers</p><h2 id="faq-title" className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Scopease, explained.</h2><div className="mt-10 max-w-3xl divide-y divide-obsidian-ink/10">{faqs.map((faq) => <details key={faq.question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium text-obsidian-ink [&::-webkit-details-marker]:hidden">{faq.question}<span aria-hidden className="text-2xl font-normal text-iris-pulse transition group-open:rotate-45">+</span></summary><p className="mt-3 max-w-2xl pr-10 text-base leading-7 text-fog">{faq.answer}</p></details>)}</div></section>
      </main>
    </>
  );
}

function Proof({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <article><div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-graphite text-iris-pulse">{icon}</div><h3 className="text-lg font-medium">{title}</h3><p className="mt-2 text-sm leading-6 text-white/60">{text}</p></article>; }

function Step({ number, title, text }: { number: string; title: string; text: string }) { return <article className="border-t border-obsidian-ink/15 pt-4"><p className="text-xs font-bold tracking-[0.16em] text-iris-pulse">{number}</p><h3 className="mt-4 text-xl font-medium">{title}</h3><p className="mt-3 text-sm leading-6 text-fog">{text}</p><Check className="mt-7 h-5 w-5 text-iris-pulse" aria-hidden /></article>; }
