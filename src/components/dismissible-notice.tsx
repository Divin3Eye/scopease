"use client";

import { useState } from "react";
import { X } from "lucide-react";

export default function DismissibleNotice({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800" role="status">
      <div>{children}</div>
      <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss notification" className="shrink-0 rounded-md p-0.5 text-amber-700 transition hover:bg-amber-100"><X className="h-4 w-4" /></button>
    </div>
  );
}
