"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroArt() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.25)]">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-zinc-950">Brand website — $1,500</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300 bg-lime-100 px-2.5 py-0.5 text-xs font-medium text-lime-800">
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> Active
          </span>
        </div>
        <div className="mt-3 space-y-2 text-sm">
          <div className="rounded-lg bg-zinc-50 p-3 text-zinc-600">
            Original scope approved · frozen snapshot saved
          </div>
          <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-3">
            <span className="text-amber-900">“Can we add a blog?” → change order +$200 · +2d</span>
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-800">
              Approved
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-3">
            <span className="font-medium text-zinc-900">INV-001 · $1,870.00</span>
            <span className="rounded-full bg-zinc-950 px-2.5 py-0.5 text-xs font-medium text-white">
              Invoice
            </span>
          </div>
        </div>
      </div>
      <motion.div
        aria-hidden
        className="absolute -left-4 -top-4 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 shadow-lg"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        ✓ Scope approved
      </motion.div>
      <motion.div
        aria-hidden
        className="absolute -bottom-4 -right-3 rounded-xl bg-zinc-950 px-3 py-2 text-xs font-medium text-white shadow-lg"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        +$200 captured, not lost
      </motion.div>
    </motion.div>
  );
}
