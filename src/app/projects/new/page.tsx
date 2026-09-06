"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewProject() {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [form, setForm] = useState({
    client_name: "", client_email: "", scope_text: "",
    base_price_usd: "1500", revisions_included: "2",
  });

  return (
    <form
      className="mx-auto max-w-lg space-y-4"
      onSubmit={async (e) => {
        e.preventDefault(); setErr("");
        const res = await fetch("/api/projects", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, base_price_usd: Number(form.base_price_usd), revisions_included: Number(form.revisions_included) }),
        });
        const data = await res.json();
        if (!res.ok) { setErr(data.error ?? "Failed"); return; }
        router.push(`/projects/${data.id}`);
      }}
    >
      <h1 className="text-2xl font-bold">New project</h1>
      {err && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
      <input className="w-full rounded border px-3 py-2" placeholder="Client name" required
        value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} />
      <input className="w-full rounded border px-3 py-2" placeholder="Client email" type="email" required
        value={form.client_email} onChange={(e) => setForm({ ...form, client_email: e.target.value })} />
      <textarea className="w-full rounded border px-3 py-2" rows={6} placeholder="Original scope (plain text, bullets ok)" required
        value={form.scope_text} onChange={(e) => setForm({ ...form, scope_text: e.target.value })} />
      <div className="flex gap-3">
        <label className="flex-1 text-sm">Base price ($ USD — USD only)
          <input className="mt-1 w-full rounded border px-3 py-2" type="number" min="0" step="0.01" required
            value={form.base_price_usd} onChange={(e) => setForm({ ...form, base_price_usd: e.target.value })} />
        </label>
        <label className="w-32 text-sm">Revisions incl.
          <input className="mt-1 w-full rounded border px-3 py-2" type="number" min="0" step="1"
            value={form.revisions_included} onChange={(e) => setForm({ ...form, revisions_included: e.target.value })} />
        </label>
      </div>
      <button className="w-full rounded bg-black px-4 py-2 text-white">Create project</button>
    </form>
  );
}
