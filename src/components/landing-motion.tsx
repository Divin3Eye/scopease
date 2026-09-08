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

/* Line-mask reveal — kinetic editorial headline lines */
export function MaskReveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className ?? ""}`}>
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* Infinite type band — duplicated track, aria-safe */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden" aria-hidden>
      <div className="animate-marquee flex w-max items-center gap-8 pr-8">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap">
            <span className="font-display text-[26px] leading-[1.13] text-white">{t}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-iris-pulse" />
          </span>
        ))}
      </div>
    </div>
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
      {/* Abstract painted wash behind the product panels */}
      <div
        aria-hidden
        className="absolute -inset-6 rounded-lg bg-deep-teal/90"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 70% at 30% 20%, rgb(255 255 255 / 0.14), transparent 60%), radial-gradient(ellipse 70% 60% at 75% 80%, rgb(37 99 235 / 0.34), transparent 65%)",
        }}
      />
      {/* Dashboard preview panel */}
      <div className="relative rounded-lg bg-canvas p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-obsidian-ink">Brand website — $1,500</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/10 bg-black/5 px-2.5 py-0.5 text-xs font-medium text-obsidian-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> Active
          </span>
        </div>
        {/* Mini iris chart stroke */}
        <svg aria-hidden viewBox="0 0 200 36" className="mt-3 h-9 w-full">
          <path
            d="M0 28 C 30 26, 45 18, 70 20 S 120 30, 145 14 S 180 6, 200 10"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2"
          />
        </svg>
        <div className="mt-1 divide-y divide-ash text-sm">
          <div className="py-3 text-fog">
            Original scope approved · frozen snapshot saved
          </div>
          <div className="flex items-center justify-between gap-2 py-3">
            <span className="text-obsidian-ink">“Can we add a blog?” → +$200 · +2d</span>
            <span className="rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              Approved
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-3">
            <span className="font-medium text-obsidian-ink">INV-001 · $1,870.00</span>
            <span className="rounded-full bg-obsidian-ink px-2.5 py-0.5 text-xs font-medium text-white">
              Invoice
            </span>
          </div>
        </div>
      </div>
      <motion.div
        aria-hidden
        className="absolute -left-4 -top-4 rounded-lg border border-obsidian-ink/10 bg-canvas px-3 py-2 text-xs font-medium text-obsidian-ink"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        ✓ Scope approved
      </motion.div>
      <motion.div
        aria-hidden
        className="absolute -bottom-4 -right-3 rounded-lg bg-obsidian-ink px-3 py-2 text-xs font-medium text-white"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        +$200 captured, not lost
      </motion.div>
    </motion.div>
  );
}
