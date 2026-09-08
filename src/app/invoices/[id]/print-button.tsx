"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      className="inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-carbon print:hidden"
      onClick={() => window.print()}
    >
      <Printer className="h-4 w-4" /> Print / Save PDF
    </button>
  );
}
