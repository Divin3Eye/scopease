import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-2xl rounded-lg border border-obsidian-ink/10 bg-canvas p-8 shadow-[0_24px_80px_rgb(15_23_42/0.08)] md:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-iris-pulse/10 text-iris-pulse">
          <FileQuestion className="h-5 w-5" aria-hidden />
        </div>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-fog">
          404 - Page not found
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-obsidian-ink sm:text-5xl">
          This page is outside the agreed scope.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-fog">
          The link may be old, mistyped, or no longer available. Head back to your dashboard and pick up from a project record that exists.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-carbon"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink px-5 py-3 text-sm font-medium text-obsidian-ink transition hover:bg-obsidian-ink hover:text-white"
          >
            Scopease home
          </Link>
        </div>
      </div>
    </section>
  );
}
