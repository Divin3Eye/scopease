"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";

export default function DismissibleNotice({
  children,
  className = "border-amber-200 bg-amber-50 text-amber-800",
  buttonClassName = "text-amber-700 hover:bg-amber-100",
}: {
  children: ReactNode;
  className?: string;
  buttonClassName?: string;
}) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2 text-sm ${className}`} role="status">
      <div>{children}</div>
      <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss notification" className={`shrink-0 cursor-pointer rounded-md p-0.5 transition ${buttonClassName}`}><X className="h-4 w-4" /></button>
    </div>
  );
}
