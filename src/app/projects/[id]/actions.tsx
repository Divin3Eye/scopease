"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fmtUSD, type ChangeRequest, type Invoice, type Project } from "@/lib/types";
import { Card, EmptyState, Notice, StatusPill } from "@/components/ui";
import { Copy, Loader2, MessageCircle, Plus, Receipt } from "lucide-react";

export default function ProjectActions({
  project: p,
  changes,
  invoices,
}: {
  project: Project;
  changes: ChangeRequest[];
  invoices: Invoice[];
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [msgTone, setMsgTone] = useState<"neutral" | "success" | "error">("neutral");
  const [busy, setBusy] = useState<string | null>(null);
  const [change, setChange] = useState({
    title: "",
    description: "",
    extra_cost_usd: "200",
    extra_days: "2",
  });
  const [tax, setTax] = useState("0");
  const [origin, setOrigin] = useState("");
  // Browser origin is intentionally read after hydration to avoid server/client markup drift.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  const call = async (key: string, url: string, opts?: RequestInit) => {
    setBusy(key);
    try {
      const res = await fetch(url, opts);
      const data = await res.json().catch(() => ({}));
      setMsg(data.message ?? data.error ?? (res.ok ? "Done" : "Failed"));
      setMsgTone(res.ok ? "success" : "error");
      if (res.ok) router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const approvalUrl = p.scope_token && origin ? `${origin}/a/${p.scope_token}` : null;
  const changeUrl = (token: string | null) => (token && origin ? `${origin}/c/${token}` : null);

  const spin = (key: string) =>
    busy === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null;

  return (
    <div className="space-y-6">
      {msg && (
        <Notice tone={msgTone === "success" ? "success" : msgTone === "error" ? "error" : "neutral"}>
          {msg}
        </Notice>
      )}

      {/* Approval link */}
      <Card>
        <h2 className="font-semibold text-zinc-950">Client approval link</h2>
        <p className="mt-0.5 text-sm text-zinc-500">
          Verified invitation, expires shortly, and requires the invited client to sign in and verify their email.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            disabled={busy !== null}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => call("approve-link", `/api/projects/${p.id}/approve-link`, { method: "POST" })}
          >
            {spin("approve-link")}
            {approvalUrl ? "Regenerate link" : "Generate approval link"}
          </button>
          {approvalUrl && (
            <>
              <button
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
                onClick={() => {
                  navigator.clipboard.writeText(approvalUrl);
                  setMsg("Link copied to clipboard");
                  setMsgTone("neutral");
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy link
              </button>
              <button
                disabled={busy !== null}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:opacity-60"
                onClick={() => call("resend", `/api/projects/${p.id}/resend`, { method: "POST" })}
              >
                {spin("resend")} Resend / nudge
              </button>
              <a
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
                href={`https://wa.me/?text=${encodeURIComponent(`Hi ${p.client_name}! I’ve sent your project scope for review. Please sign in or create your client account, verify your email, and approve it here: ${approvalUrl}`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Share via WhatsApp
              </a>
            </>
          )}
        </div>
        {approvalUrl && (
          <p className="mt-2 break-all rounded-lg bg-zinc-50 p-2 text-xs text-zinc-500">{approvalUrl}</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2 border-t border-zinc-100 pt-3 text-sm">
          <button
            disabled={busy !== null}
            className="rounded-xl border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60"
            onClick={() => call("revision", `/api/projects/${p.id}/revision`, { method: "POST" })}
          >
            {busy === "revision" ? "Logging…" : "+ Log revision used"}
          </button>
          <button
            disabled={busy !== null}
            className="rounded-xl border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60"
            onClick={() => call("archive", `/api/projects/${p.id}/archive`, { method: "POST" })}
          >
            {busy === "archive" ? "Archiving…" : "Archive (frees Free-tier slot)"}
          </button>
        </div>
      </Card>

      {/* Change requests */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-zinc-950">Change requests ({changes.length})</h2>
        </div>
        <form
          className="mt-3 grid gap-2 rounded-xl bg-zinc-50/70 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            call("change-new", "/api/changes", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                project_id: p.id,
                ...change,
                extra_cost_usd: Number(change.extra_cost_usd),
                extra_days: Number(change.extra_days),
              }),
            });
          }}
        >
          <label className="sr-only" htmlFor="change-title">Change title</label>
          <input
            id="change-title"
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
            placeholder="Title (e.g. Extra landing page)"
            required
            value={change.title}
            onChange={(e) => setChange({ ...change, title: e.target.value })}
          />
          <label className="sr-only" htmlFor="change-desc">Change description</label>
          <input
            id="change-desc"
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
            placeholder="Description"
            value={change.description}
            onChange={(e) => setChange({ ...change, description: e.target.value })}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="change-cost">Extra cost USD</label>
            <input
              id="change-cost"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
              type="number"
              min="0"
              step="0.01"
              placeholder="$ extra"
              value={change.extra_cost_usd}
              onChange={(e) => setChange({ ...change, extra_cost_usd: e.target.value })}
            />
            <label className="sr-only" htmlFor="change-days">Extra days</label>
            <input
              id="change-days"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
              type="number"
              min="0"
              step="1"
              placeholder="days extra"
              value={change.extra_days}
              onChange={(e) => setChange({ ...change, extra_days: e.target.value })}
            />
            <button
              disabled={busy === "change-new"}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {spin("change-new")} <Plus className="h-3.5 w-3.5" /> Log + get link
            </button>
          </div>
        </form>

        <div className="mt-3 space-y-2">
          {changes.length === 0 && (
            <EmptyState
              title="No change requests yet"
              body="When the client asks for “one more thing”, log it here with a price + timeline impact."
            />
          )}
          {changes.map((c) => (
            <div key={c.id} className="rounded-xl border border-zinc-200 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-zinc-950">{c.title}</strong>
                <StatusPill status={c.status} />
              </div>
              {c.description && <p className="mt-0.5 text-zinc-600">{c.description}</p>}
              <p className="mt-0.5 text-zinc-600">
                {fmtUSD(c.extra_cost_usd)} · +{c.extra_days}d
              </p>
              {c.decline_note && (
                <p className="mt-1 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                  Client declined: {c.decline_note} — edit &amp; re-quote ↓
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                {c.approval_token && c.status === "Awaiting Approval" && changeUrl(c.approval_token) && (
                  <>
                    <button
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                      onClick={() => {
                        navigator.clipboard.writeText(changeUrl(c.approval_token)!);
                        setMsg("Change link copied");
                        setMsgTone("neutral");
                      }}
                    >
                      <Copy className="h-3 w-3" /> Copy change link
                    </button>
                    <a
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                      href={`https://wa.me/?text=${encodeURIComponent(`Change order: ${c.title} — ${fmtUSD(c.extra_cost_usd)}, +${c.extra_days} days. Approve here: ${changeUrl(c.approval_token)}`)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp
                    </a>
                  </>
                )}
                {(c.status === "Declined" || c.status === "Draft Quote") && (
                  <button
                    disabled={busy === `requote-${c.id}`}
                    className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
                    onClick={() => {
                      const cost = prompt("Re-quoted extra cost (USD)?", String(c.extra_cost_usd));
                      if (cost === null) return;
                      call(`requote-${c.id}`, `/api/changes/${c.id}/requote`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ extra_cost_usd: Number(cost) }),
                      });
                    }}
                  >
                    {busy === `requote-${c.id}` ? "Sending…" : "Re-quote → resend"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Invoices */}
      <Card>
        <h2 className="font-semibold text-zinc-950">Invoices ({invoices.length})</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor="tax" className="text-zinc-600">
            GST/tax %{" "}
            <input
              id="tax"
              className="w-20 rounded-xl border border-zinc-200 px-2 py-1.5 text-sm focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              inputMode="decimal"
            />
          </label>
          <button
            disabled={busy === "invoice-new"}
            className="inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-carbon disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() =>
              call("invoice-new", "/api/invoices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ project_id: p.id, tax_percent: Number(tax) }),
              })
            }
          >
            {spin("invoice-new")} <Receipt className="h-4 w-4" /> Generate invoice
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {invoices.length === 0 && (
            <EmptyState
              title="No invoices yet"
              body="Invoices are built from the base scope + approved change orders only."
            />
          )}
          {invoices.map((inv: Invoice) => (
            <div
              key={inv.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 p-3 text-sm"
            >
              <a href={`/invoices/${inv.id}`} className="hover:underline">
                <strong className="text-zinc-950">{inv.number}</strong>
                <span className="text-zinc-500"> · {fmtUSD(inv.total_usd)} · </span>
                <StatusPill status={inv.status} />
              </a>
              {inv.status === "Unpaid" && (
                <div className="flex gap-2">
                  <button
                    disabled={busy === `remind-${inv.id}`}
                    className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
                    onClick={() => call(`remind-${inv.id}`, `/api/invoices/${inv.id}/remind`, { method: "POST" })}
                  >
                    {busy === `remind-${inv.id}` ? "Sending…" : "Remind client"}
                  </button>
                  <button
                    disabled={busy === `pay-${inv.id}`}
                    className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
                    onClick={() => {
                    const by = prompt("Logged as paid by (name)?", "me") ?? "me";
                    call(`pay-${inv.id}`, `/api/invoices/${inv.id}/pay`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ paid_by: by }),
                    });
                    }}
                  >
                    {busy === `pay-${inv.id}` ? "Saving…" : "Mark as Paid"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          Razorpay payment link: stubbed in Phase 1 (shows placeholder on invoice).
        </p>
        <a href={`/projects/${p.id}/proof`} className="mt-3 inline-flex text-sm font-medium text-iris-pulse hover:underline">
          View / print proof packet →
        </a>
        <p className="mt-2 text-xs text-zinc-500">Scopease records agreements and payment status; it does not guarantee payment or replace a contract or escrow.</p>
      </Card>
    </div>
  );
}
