"use client";
import { useState } from "react";

export default function ApproveButton({ projectId, token }: { projectId: string; token: string }) {
  const [done, setDone] = useState("");
  if (done) return <p className="rounded bg-green-50 p-3 text-sm">{done}</p>;
  return (
    <button className="w-full rounded bg-black px-4 py-3 text-white"
      onClick={async () => {
        const res = await fetch(`/api/projects/${projectId}/approve`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }),
        });
        const data = await res.json();
        setDone(res.ok ? `Approved at ${new Date(data.approved_at).toLocaleString()} — frozen snapshot saved.` : (data.error ?? "Failed"));
      }}>
      I Approve This Scope
    </button>
  );
}
