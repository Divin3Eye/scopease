"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-2xl rounded-lg border border-red-200 bg-red-50 p-8 shadow-[0_24px_80px_rgb(15_23_42/0.08)] md:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-red-700">
          <AlertTriangle className="h-5 w-5" aria-hidden />
        </div>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-red-700">
          500 - Something broke
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-obsidian-ink sm:text-5xl">
          Scopease hit a temporary snag.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-red-900/70">
          Your project records are still protected. Try loading this page again, or return to your dashboard and continue from there.
        </p>
        {error.digest && (
          <p className="mt-4 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs text-red-900/60">
            Error reference: {error.digest}
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-carbon"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Try again
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink px-5 py-3 text-sm font-medium text-obsidian-ink transition hover:bg-obsidian-ink hover:text-white"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
