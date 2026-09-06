"use client";
import { useState } from "react";

export default function ChangeDecision({ changeId, token }: { changeId: string; token: string }) {
  const [done, setDone] = useState("");
  const [note, setNote] = useState("");
  if (done) return <p className="rounded bg-green-50 p-3 text-sm">{done}</p>;
  return (
    <div className="space-y-3">
      <button className="w-full rounded bg-black px-4 py-3 text-white"
        onClick={async () => {
          const res = await fetch(`/api/changes/${changeId}/decision`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token, decision: "Approved" }),
          });
          const d = await res.json();
          setDone(res.ok ? `Approved at ${new Date(d.decided_at).toLocaleString()} — added as a billable item.` : (d.error ?? "Failed"));
        }}>Approve change</button>
      <div className="rounded border p-3 space-y-2">
        <input className="w-full rounded border px-2 py-1 text-sm" placeholder="Decline note (required to decline)"
          value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="w-full rounded border px-4 py-2 text-sm"
          onClick={async () => {
            const res = await fetch(`/api/changes/${changeId}/decision`, {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token, decision: "Declined", decline_note: note }),
            });
            const d = await res.json();
            setDone(res.ok ? "Declined — returned to your freelancer as a Draft Quote for re-quote." : (d.error ?? "Failed"));
          }}>Decline with note</button>
      </div>
    </div>
  );
}
