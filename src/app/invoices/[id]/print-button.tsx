"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 print:hidden"
      onClick={() => window.print()}
    >
      <Printer className="h-4 w-4" /> Print / Save PDF
    </button>
  );
}
