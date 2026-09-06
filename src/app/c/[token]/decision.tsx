"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function ChangeDecision({ changeId, token }: { changeId: string; token: string }) {
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState<"approve" | "decline" | null>(null);
  if (done)
    return (
      <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
        {done}
      </p>
    );
  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        disabled={loading !== null}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-3 font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        onClick={async () => {
          setLoading("approve");
          setError("");
          try {
            const res = await fetch(`/api/changes/${changeId}/decision`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token, decision: "Approved" }),
            });
            const d = await res.json();
            if (res.ok) {
              setDone(`Approved at ${new Date(d.decided_at).toLocaleString()} — added as a billable item.`);
            } else {
              setError(d.error ?? "Failed — ask your freelancer for a fresh link.");
            }
          } finally {
            setLoading(null);
          }
        }}
      >
        {loading === "approve" && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading === "approve" ? "Approving…" : "Approve change"}
      </button>
      <div className="space-y-2 rounded-xl border border-zinc-200 bg-white p-3">
        <label htmlFor="decline-note" className="block text-sm font-medium text-zinc-800">
          Decline with note
        </label>
        <input
          id="decline-note"
          className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-lime-600 focus:outline-none focus:ring-2 focus:ring-lime-500/30"
          placeholder="Decline note (required to decline)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button
          disabled={loading !== null}
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={async () => {
            setLoading("decline");
            setError("");
            try {
              const res = await fetch(`/api/changes/${changeId}/decision`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, decision: "Declined", decline_note: note }),
              });
              const d = await res.json();
              if (res.ok) {
                setDone("Declined — returned to your freelancer as a Draft Quote for re-quote.");
              } else {
                setError(d.error ?? "Failed — a note is required to decline.");
              }
            } finally {
              setLoading(null);
            }
          }}
        >
          {loading === "decline" ? "Declining…" : "Decline with note"}
        </button>
      </div>
    </div>
  );
}
