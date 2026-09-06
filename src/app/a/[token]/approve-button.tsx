"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function ApproveButton({ projectId, token }: { projectId: string; token: string }) {
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  if (done)
    return (
      <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
        {done}
      </p>
    );
  return (
    <div className="space-y-2">
      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime-500 px-4 py-3 font-semibold text-zinc-950 transition hover:bg-lime-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        onClick={async () => {
          setLoading(true);
          setError("");
          try {
            const res = await fetch(`/api/projects/${projectId}/approve`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token }),
            });
            const data = await res.json();
            if (res.ok) {
              setDone(`Approved at ${new Date(data.approved_at).toLocaleString()} — frozen snapshot saved.`);
            } else {
              setError(data.error ?? "Approval failed — ask your freelancer for a fresh link.");
            }
          } finally {
            setLoading(false);
          }
        }}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? "Approving…" : "I Approve This Scope"}
      </button>
    </div>
  );
}
