"use client";

import { motion } from "framer-motion";
import { clsx } from "clsx";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

/* ---------- Button ---------- */

type ButtonVariant = "primary" | "dark" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-obsidian-ink text-white font-medium hover:bg-carbon border border-obsidian-ink",
  dark: "bg-obsidian-ink text-white font-medium hover:bg-carbon",
  secondary:
    "bg-transparent text-obsidian-ink border border-obsidian-ink hover:bg-obsidian-ink hover:text-white",
  ghost: "bg-transparent text-obsidian-ink hover:bg-black/5 border border-transparent",
  danger: "bg-white text-red-700 border border-red-200 hover:bg-red-50",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "px-3.5 py-1.5 text-sm rounded-full",
  md: "px-5 py-2 text-[15px] rounded-full",
  lg: "px-5 py-3 text-[15px] rounded-full",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}) {
  const isDisabled = disabled || loading;
  return (
    <motion.button
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      className={clsx(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-60",
        buttonStyles[variant],
        buttonSizes[size],
        className
      )}
      {...(rest as Record<string, unknown>)}
    >
      {loading && (
        <span
          aria-hidden
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </motion.button>
  );
}

/* ---------- Card ---------- */

export function Card({
  className,
  children,
  hover = false,
}: {
  className?: string;
  children: ReactNode;
  hover?: boolean;
}) {
  return (
    <div
      className={clsx(
        "rounded-lg border border-obsidian-ink/10 bg-canvas p-6",
        hover && "card-hover",
        className
      )}
    >
      {children}
    </div>
  );
}

/* ---------- Input / Textarea ---------- */

const inputBase =
  "w-full rounded-lg border border-obsidian-ink bg-canvas px-3 py-2 text-sm text-obsidian-ink placeholder:text-fog transition-colors hover:border-obsidian-ink focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25";

export function Input({
  label,
  hint,
  error,
  id,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const inputId = id ?? rest.name;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-obsidian-ink">
          {label}
        </label>
      )}
      <input id={inputId} className={clsx(inputBase, error && "border-red-300 focus:border-red-400 focus:ring-red-200", className)} {...rest} />
      {hint && !error && <p className="text-xs text-fog">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  hint,
  id,
  className,
  ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
}) {
  const inputId = id ?? rest.name;
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-obsidian-ink">
          {label}
        </label>
      )}
      <textarea id={inputId} className={clsx(inputBase, "min-h-28", className)} {...rest} />
      {hint && <p className="text-xs text-fog">{hint}</p>}
    </div>
  );
}

/* ---------- Badges / Status pills ---------- */

const STATUS_STYLES: Record<string, string> = {
  // 5 project statuses — visually distinct
  Draft: "bg-black/5 text-obsidian-ink border-obsidian-ink/10",
  "Awaiting Approval": "bg-amber-100 text-amber-800 border-amber-200",
  Active: "bg-obsidian-ink text-white border-obsidian-ink",
  "Ready to Invoice": "bg-emerald-100 text-emerald-800 border-emerald-200",
  Completed: "bg-slate-100 text-slate-700 border-slate-200",
  // 4 change states
  "Draft Quote": "bg-black/5 text-obsidian-ink border-obsidian-ink/10",
  Approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Declined: "bg-red-100 text-red-700 border-red-200",
  // invoices
  Unpaid: "bg-amber-100 text-amber-800 border-amber-200",
  Paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  return (
    <Badge className={clsx(STATUS_STYLES[status] ?? "bg-black/5 text-obsidian-ink border-obsidian-ink/10", className)}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </Badge>
  );
}

/* ---------- EmptyState ---------- */

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-ash bg-canvas px-6 py-10 text-center">
      {icon && <div className="mb-1 text-fog">{icon}</div>}
      <p className="font-medium text-obsidian-ink">{title}</p>
      {body && <p className="max-w-sm text-sm text-fog">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/* ---------- PageHeader ---------- */

export function PageHeader({
  eyebrow,
  title,
  sub,
  actions,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-widest text-fog">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl tracking-[-0.03em] text-obsidian-ink md:text-[26px] md:leading-[1.13]">{title}</h1>
        {sub && <p className="max-w-xl text-sm text-fog md:text-base">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* ---------- Small helpers ---------- */

export function Notice({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "warn" | "success" | "error" | "accent";
  children: ReactNode;
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-black/5 text-obsidian-ink border-obsidian-ink/10",
    warn: "bg-amber-50 text-amber-800 border-amber-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    error: "bg-red-50 text-red-700 border-red-200",
    accent: "bg-iris-pulse/10 text-obsidian-ink border-iris-pulse/30",
  };
  return (
    <div role="status" className={clsx("rounded-lg border p-3 text-sm", tones[tone], className)}>
      {children}
    </div>
  );
}
