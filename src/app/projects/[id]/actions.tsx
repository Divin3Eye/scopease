"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { fmtUSD, type ChangeRequest, type Invoice, type Project } from "@/lib/types";

export default function ProjectActions({ project: p, changes, invoices }: { project: Project; changes: ChangeRequest[]; invoices: Invoice[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [change, setChange] = useState({ title: "", description: "", extra_cost_usd: "200", extra_days: "2" });
  const [tax, setTax] = useState("0");

  const call = async (url: string, opts?: RequestInit) => {
    const res = await fetch(url, opts);
    const data = await res.json().catch(() => ({}));
    setMsg(data.message ?? data.error ?? (res.ok ? "Done" : "Failed"));
    if (res.ok) router.refresh();
  };

  const approvalUrl = p.scope_token
    ? `${location.origin}/a/${p.scope_token}` : null;

  return (
    <div className="space-y-6">
      {msg && <p className="rounded bg-zinc-100 p-2 text-sm">{msg}</p>}

      <section className="rounded border bg-white p-4 space-y-2">
        <h2 className="font-semibold">Client approval link</h2>
        <div className="flex flex-wrap gap-2">
          <button className="rounded bg-black px-3 py-1.5 text-sm text-white"
            onClick={() => call(`/api/projects/${p.id}/approve-link`, { method: "POST" })}>
            {approvalUrl ? "Regenerate link" : "Generate approval link"}
          </button>
          {approvalUrl && (
            <>
              <button className="rounded border px-3 py-1.5 text-sm"
                onClick={() => { navigator.clipboard.writeText(approvalUrl); setMsg("Link copied"); }}>Copy link</button>
              <button className="rounded border px-3 py-1.5 text-sm"
                onClick={() => call(`/api/projects/${p.id}/resend`, { method: "POST" })}>Resend / nudge</button>
              <a className="rounded border px-3 py-1.5 text-sm"
                href={`https://wa.me/?text=${encodeURIComponent(`Hi ${p.client_name}! Please approve your project scope here: ${approvalUrl}`)}`}
                target="_blank">Share via WhatsApp</a>
            </>
          )}
        </div>
        {approvalUrl && <p className="break-all text-xs text-zinc-500">{approvalUrl} (expires 14 days, no login needed)</p>}
        <div className="flex gap-2 text-sm">
          <button className="rounded border px-3 py-1" onClick={() => call(`/api/projects/${p.id}/revision`, { method: "POST" })}>+ Log revision used</button>
          <button className="rounded border px-3 py-1" onClick={() => call(`/api/projects/${p.id}/archive`, { method: "POST" })}>Archive (frees Free-tier slot)</button>
        </div>
      </section>

      <section className="rounded border bg-white p-4 space-y-3">
        <h2 className="font-semibold">Change requests ({changes.length})</h2>
        <form className="grid gap-2" onSubmit={(e) => {
          e.preventDefault();
          call("/api/changes", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ project_id: p.id, ...change, extra_cost_usd: Number(change.extra_cost_usd), extra_days: Number(change.extra_days) }) });
        }}>
          <input className="rounded border px-2 py-1 text-sm" placeholder="Title (e.g. Extra landing page)" required
            value={change.title} onChange={(e) => setChange({ ...change, title: e.target.value })} />
          <input className="rounded border px-2 py-1 text-sm" placeholder="Description"
            value={change.description} onChange={(e) => setChange({ ...change, description: e.target.value })} />
          <div className="flex gap-2">
            <input className="w-full rounded border px-2 py-1 text-sm" type="number" min="0" step="0.01" placeholder="$ extra"
              value={change.extra_cost_usd} onChange={(e) => setChange({ ...change, extra_cost_usd: e.target.value })} />
            <input className="w-full rounded border px-2 py-1 text-sm" type="number" min="0" step="1" placeholder="days extra"
              value={change.extra_days} onChange={(e) => setChange({ ...change, extra_days: e.target.value })} />
            <button className="rounded bg-black px-3 py-1 text-sm text-white">Log + get link</button>
          </div>
        </form>
        {changes.map((c) => (
          <div key={c.id} className="rounded border p-3 text-sm">
            <div className="flex justify-between"><strong>{c.title}</strong><span className="text-xs">{c.status}</span></div>
            <p className="text-zinc-600">{fmtUSD(c.extra_cost_usd)} · +{c.extra_days}d</p>
            {c.decline_note && <p className="text-xs text-red-600">Client declined: {c.decline_note} — edit & re-quote ↓</p>}
            <div className="mt-1 flex flex-wrap gap-2">
              {c.approval_token && c.status === "Awaiting Approval" && (
                <>
                  <button className="rounded border px-2 py-0.5 text-xs"
                    onClick={() => { navigator.clipboard.writeText(`${location.origin}/c/${c.approval_token}`); setMsg("Change link copied"); }}>Copy change link</button>
                  <a className="rounded border px-2 py-0.5 text-xs"
                    href={`https://wa.me/?text=${encodeURIComponent(`Change order: ${c.title} — ${fmtUSD(c.extra_cost_usd)}, +${c.extra_days} days. Approve here: ${location.origin}/c/${c.approval_token}`)}`}
                    target="_blank">WhatsApp</a>
                </>
              )}
              {(c.status === "Declined" || c.status === "Draft Quote") && (
                <button className="rounded border px-2 py-0.5 text-xs"
                  onClick={() => {
                    const cost = prompt("Re-quoted extra cost (USD)?", String(c.extra_cost_usd));
                    if (cost === null) return;
                    call(`/api/changes/${c.id}/requote`, { method: "POST", headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ extra_cost_usd: Number(cost) }) });
                  }}>Re-quote → resend</button>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="rounded border bg-white p-4 space-y-2">
        <h2 className="font-semibold">Invoices ({invoices.length})</h2>
        <div className="flex items-center gap-2 text-sm">
          <label>GST/tax % <input className="w-20 rounded border px-2 py-1" value={tax} onChange={(e) => setTax(e.target.value)} /></label>
          <button className="rounded bg-black px-3 py-1.5 text-white"
            onClick={() => call("/api/invoices", { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ project_id: p.id, tax_percent: Number(tax) }) })}>Generate invoice</button>
        </div>
        {invoices.map((inv) => (
          <div key={inv.id} className="flex items-center justify-between rounded border p-2 text-sm">
            <a href={`/invoices/${inv.id}`} className="hover:underline"><strong>{inv.number}</strong> · {fmtUSD(inv.total_usd)} · {inv.status}</a>
            {inv.status === "Unpaid" && (
              <button className="rounded border px-2 py-0.5 text-xs"
                onClick={() => { const by = prompt("Logged as paid by (name)?", "me") ?? "me"; call(`/api/invoices/${inv.id}/pay`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paid_by: by }) }); }}>
                Mark as Paid</button>
            )}
          </div>
        ))}
        <p className="text-xs text-zinc-500">Razorpay payment link: stubbed in Phase 1 (shows placeholder on invoice).</p>
      </section>
    </div>
  );
}
