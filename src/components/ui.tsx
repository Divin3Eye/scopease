"use client";

import { motion } from "framer-motion";
import { clsx } from "clsx";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

/* ---------- Button ---------- */

type ButtonVariant = "primary" | "dark" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-lime-500 text-zinc-950 font-semibold hover:bg-lime-400 border border-lime-600/20 shadow-sm",
  dark: "bg-zinc-950 text-white font-semibold hover:bg-zinc-800 shadow-sm",
  secondary:
    "bg-white text-zinc-900 border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50",
  ghost: "bg-transparent text-zinc-700 hover:bg-zinc-100 border border-transparent",
  danger: "bg-white text-red-700 border border-red-200 hover:bg-red-50",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-4 py-2 text-sm rounded-xl",
  lg: "px-6 py-3 text-base rounded-xl",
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
        "rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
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
  "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 shadow-[0_1px_2px_rgb(0_0_0/0.03)] transition-colors hover:border-zinc-300 focus:border-lime-600 focus:outline-none focus:ring-2 focus:ring-lime-500/30";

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
        <label htmlFor={inputId} className="block text-sm font-medium text-zinc-800">
          {label}
        </label>
      )}
      <input id={inputId} className={clsx(inputBase, error && "border-red-300 focus:border-red-400 focus:ring-red-200", className)} {...rest} />
      {hint && !error && <p className="text-xs text-zinc-500">{hint}</p>}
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
        <label htmlFor={inputId} className="block text-sm font-medium text-zinc-800">
          {label}
        </label>
      )}
      <textarea id={inputId} className={clsx(inputBase, "min-h-28", className)} {...rest} />
      {hint && <p className="text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

/* ---------- Badges / Status pills ---------- */

const STATUS_STYLES: Record<string, string> = {
  // 5 project statuses — visually distinct
  Draft: "bg-zinc-100 text-zinc-700 border-zinc-200",
  "Awaiting Approval": "bg-amber-100 text-amber-800 border-amber-200",
  Active: "bg-lime-100 text-lime-800 border-lime-300",
  "Ready to Invoice": "bg-sky-100 text-sky-800 border-sky-200",
  Completed: "bg-violet-100 text-violet-800 border-violet-200",
  // 4 change states
  "Draft Quote": "bg-zinc-100 text-zinc-700 border-zinc-200",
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
    <Badge className={clsx(STATUS_STYLES[status] ?? "bg-zinc-100 text-zinc-700 border-zinc-200", className)}>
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
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center">
      {icon && <div className="mb-1 text-zinc-400">{icon}</div>}
      <p className="font-semibold text-zinc-900">{title}</p>
      {body && <p className="max-w-sm text-sm text-zinc-500">{body}</p>}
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
          <p className="text-xs font-semibold uppercase tracking-widest text-lime-700">{eyebrow}</p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950 md:text-3xl">{title}</h1>
        {sub && <p className="max-w-xl text-sm text-zinc-500 md:text-base">{sub}</p>}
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
    neutral: "bg-zinc-100 text-zinc-700 border-zinc-200",
    warn: "bg-amber-50 text-amber-800 border-amber-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    error: "bg-red-50 text-red-700 border-red-200",
    accent: "bg-lime-50 text-lime-900 border-lime-200",
  };
  return (
    <div role="status" className={clsx("rounded-xl border p-3 text-sm", tones[tone], className)}>
      {children}
    </div>
  );
}
