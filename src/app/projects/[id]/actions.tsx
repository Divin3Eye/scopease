"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fmtUSD, type ChangeRequest, type Invoice, type Project } from "@/lib/types";
import { Card, EmptyState, Notice, StatusPill } from "@/components/ui";
import { Copy, CreditCard, Loader2, MessageCircle, Plus, Receipt } from "lucide-react";

export default function ProjectActions({
  project: p,
  changes,
  invoices,
  viewerRole = "freelancer",
}: {
  project: Project;
  changes: ChangeRequest[];
  invoices: Invoice[];
  viewerRole?: "freelancer" | "client";
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [msgTone, setMsgTone] = useState<"neutral" | "success" | "error">("neutral");
  const [busy, setBusy] = useState<string | null>(null);
  const [generatedApprovalUrl, setGeneratedApprovalUrl] = useState("");
  const [approvalExpiryDays, setApprovalExpiryDays] = useState("2");
  const [requote, setRequote] = useState<{
    id: string;
    title: string;
    description: string;
    extra_cost_usd: string;
    extra_days: string;
    link_expiry_days: string;
  } | null>(null);
  const [change, setChange] = useState({
    title: "",
    description: "",
    extra_cost_usd: "200",
    extra_days: "2",
    link_expiry_days: "2",
  });
  const [tax, setTax] = useState("0");
  const [origin, setOrigin] = useState("");
  const [paymentPlan, setPaymentPlan] = useState({
    label: p.payment_plan_label ?? "",
    deposit: p.deposit_amount_usd == null ? "" : String(p.deposit_amount_usd),
    depositDue: p.deposit_due_at?.slice(0, 10) ?? "",
    finalDue: p.final_payment_due_at?.slice(0, 10) ?? "",
    depositPaid: Boolean(p.deposit_paid_at),
  });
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
      if (res.ok && (key === "approve-link" || key === "resend") && typeof data.url === "string") {
        setGeneratedApprovalUrl(data.url);
      }
      if (res.ok && key === "archive") {
        router.push("/dashboard");
        return;
      }
      if (res.ok) router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const approvalUrl = generatedApprovalUrl || (p.scope_token && origin ? `${origin}/a/${p.scope_token}` : null);
  const changeUrl = (token: string | null) => (token && origin ? `${origin}/c/${token}` : null);

  const spin = (key: string) =>
    busy === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null;

  if (viewerRole === "client") {
    return (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] xl:items-start">
        {msg && (
          <Notice tone={msgTone === "success" ? "success" : msgTone === "error" ? "error" : "neutral"} className="xl:col-span-2">
            {msg}
          </Notice>
        )}
        <Card>
          <h2 className="font-semibold text-zinc-950">Request a change</h2>
          <p className="mt-1 text-sm text-zinc-500">Ask for extra work here. The freelancer adds price and timing before you approve it.</p>
          <form
            className="mt-3 grid gap-2 rounded-xl bg-zinc-50/70 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              call("client-change", `/api/client/projects/${p.id}/changes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: change.title, description: change.description }),
              });
            }}
          >
            <input className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm" placeholder="What do you need changed?" required value={change.title} onChange={(e) => setChange({ ...change, title: e.target.value })} />
            <textarea className="min-h-24 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm" placeholder="Add details so the freelancer can quote it clearly." value={change.description} onChange={(e) => setChange({ ...change, description: e.target.value })} />
            <button disabled={busy === "client-change"} className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60">
              {spin("client-change")} Send request
            </button>
          </form>
          <div className="mt-3 space-y-2">
            {changes.length === 0 ? (
              <EmptyState title="No requests yet" body="Any extra work can start here, then the freelancer quotes it before approval." />
            ) : changes.map((c) => (
              <div key={c.id} className="rounded-xl border border-zinc-200 p-3 text-sm">
                <div className="flex items-center justify-between gap-2"><strong className="text-zinc-950">{c.title}</strong><StatusPill status={c.status} /></div>
                {c.description && <p className="mt-1 text-zinc-600">{c.description}</p>}
                <p className="mt-1 text-zinc-600">{fmtUSD(c.extra_cost_usd)} · +{c.extra_days}d</p>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold text-zinc-950">Invoices ({invoices.length})</h2>
          <div className="mt-3 space-y-2">
            {invoices.length === 0 ? (
              <EmptyState title="No invoices yet" body="Approved work invoices will appear here." />
            ) : invoices.map((inv) => (
              <a key={inv.id} href={`/invoices/${inv.id}`} className="block rounded-xl border border-zinc-200 p-3 text-sm transition hover:bg-zinc-50">
                <strong className="text-zinc-950">{inv.number}</strong>
                <span className="text-zinc-500"> · {fmtUSD(inv.total_usd)} · </span>
                <StatusPill status={inv.status} />
              </a>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {msg && (
        <Notice tone={msgTone === "success" ? "success" : msgTone === "error" ? "error" : "neutral"}>
          {msg}
        </Notice>
      )}

      <Card>
        <h2 className="font-semibold text-zinc-950">Payment readiness</h2>
        <p className="mt-1 text-sm text-zinc-500">Track agreed payment timing and pause work until payment is received. This is a record, not payment processing.</p>
        <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); call("payment-plan", `/api/projects/${p.id}/payment-plan`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payment_plan_label: paymentPlan.label, deposit_amount_usd: paymentPlan.deposit, deposit_due_at: paymentPlan.depositDue, final_payment_due_at: paymentPlan.finalDue, deposit_paid: paymentPlan.depositPaid }) }); }}>
          <input aria-label="Payment plan label" placeholder="Payment plan label (optional)" value={paymentPlan.label} onChange={(e) => setPaymentPlan({ ...paymentPlan, label: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm" />
          <input aria-label="Deposit amount USD" type="number" min="0" step="0.01" placeholder="Deposit amount (USD)" value={paymentPlan.deposit} onChange={(e) => setPaymentPlan({ ...paymentPlan, deposit: e.target.value })} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm" />
          <label className="text-xs text-zinc-500">Deposit due<input aria-label="Deposit due date" type="date" value={paymentPlan.depositDue} onChange={(e) => setPaymentPlan({ ...paymentPlan, depositDue: e.target.value })} className="mt-1 block w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-800" /></label>
          <label className="text-xs text-zinc-500">Final payment due<input aria-label="Final payment due date" type="date" value={paymentPlan.finalDue} onChange={(e) => setPaymentPlan({ ...paymentPlan, finalDue: e.target.value })} className="mt-1 block w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-800" /></label>
          <label className="flex items-center gap-2 text-sm text-zinc-700 sm:col-span-2"><input type="checkbox" checked={paymentPlan.depositPaid} onChange={(e) => setPaymentPlan({ ...paymentPlan, depositPaid: e.target.checked })} /> Deposit received</label>
          <button disabled={busy === "payment-plan"} className="rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 sm:col-span-2">{busy === "payment-plan" ? "Saving…" : "Save payment plan"}</button>
        </form>
        <p className="mt-3 text-sm text-zinc-600">Deposit status: {p.deposit_paid_at ? `paid ${new Date(p.deposit_paid_at).toLocaleDateString()}` : p.deposit_amount_usd ? "unpaid" : "not specified"} · Final payment: {invoices.some((invoice) => invoice.status === "Paid") ? "recorded paid" : "due / unpaid"}</p>
      </Card>

      {/* Approval link */}
      <Card>
        <h2 className="font-semibold text-zinc-950">Client approval link</h2>
        <p className="mt-0.5 text-sm text-zinc-500">
          Verified invitation, expires shortly, and requires the invited client to sign in and verify their email.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            disabled={busy !== null}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-zinc-950 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => call("approve-link", `/api/projects/${p.id}/approve-link`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ expires_in_days: Number(approvalExpiryDays) }),
            })}
          >
            {spin("approve-link")}
            {approvalUrl ? "Regenerate link" : "Generate approval link"}
          </button>
          {approvalUrl && (
            <>
              <button
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
                onClick={() => {
                  navigator.clipboard.writeText(approvalUrl);
                  setMsg("Link copied to clipboard");
                  setMsgTone("neutral");
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy link
              </button>
              <a
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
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
        <div className="mt-3 grid gap-2 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-3 sm:grid-cols-[minmax(0,1fr)_150px_auto] sm:items-end">
          <label className="text-xs font-medium text-zinc-500">
            Client email
            <span className="mt-1 block truncate rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-800">{p.client_email}</span>
          </label>
          <label className="text-xs font-medium text-zinc-500">
            Link expires
            <select
              value={approvalExpiryDays}
              onChange={(e) => setApprovalExpiryDays(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-800"
            >
              <option value="1">1 day</option>
              <option value="2">2 days</option>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
            </select>
          </label>
          <button
            disabled={busy !== null}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => call("resend", `/api/projects/${p.id}/resend`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ expires_in_days: Number(approvalExpiryDays) }),
            })}
          >
            {spin("resend")} Resend / nudge
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-zinc-100 pt-3 text-sm">
          <button
            disabled={busy !== null}
            className="rounded-xl border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60"
            onClick={() => call("revision", `/api/projects/${p.id}/revision`, { method: "POST" })}
          >
            {busy === "revision" ? "Logging…" : "+ Log revision used"}
          </button>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] xl:items-start">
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
                  link_expiry_days: Number(change.link_expiry_days),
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
            <div className="flex flex-col gap-2 sm:flex-row xl:flex-col 2xl:flex-row">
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
              <label className="sr-only" htmlFor="change-expiry">Link expiry</label>
              <select
                id="change-expiry"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
                value={change.link_expiry_days}
                onChange={(e) => setChange({ ...change, link_expiry_days: e.target.value })}
              >
                <option value="1">1 day</option>
                <option value="2">2 days</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
              </select>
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
                        setRequote({
                          id: c.id,
                          title: c.title,
                          description: c.description ?? "",
                          extra_cost_usd: String(c.extra_cost_usd),
                          extra_days: String(c.extra_days),
                          link_expiry_days: "2",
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
          <div className="mt-3 grid gap-2 text-sm">
            <label htmlFor="tax" className="text-zinc-600">
              GST/tax %
              <input
                id="tax"
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                inputMode="decimal"
              />
            </label>
            <button
              disabled={busy === "invoice-new"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-obsidian-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-carbon disabled:cursor-not-allowed disabled:opacity-60"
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
                className="rounded-xl border border-zinc-200 p-3 text-sm"
              >
                <a href={`/invoices/${inv.id}`} className="hover:underline">
                  <strong className="text-zinc-950">{inv.number}</strong>
                  <span className="text-zinc-500"> · {fmtUSD(inv.total_usd)} · </span>
                  <StatusPill status={inv.status} />
                </a>
                {inv.status === "Unpaid" && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      disabled={busy === `remind-${inv.id}`}
                      className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
                      onClick={() => call(`remind-${inv.id}`, `/api/invoices/${inv.id}/remind`, { method: "POST" })}
                    >
                      {busy === `remind-${inv.id}` ? "Sending…" : "Remind client"}
                    </button>
                    <button
                      disabled={busy === `razorpay-${inv.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
                      onClick={() => call(`razorpay-${inv.id}`, `/api/invoices/${inv.id}/razorpay-link`, { method: "POST" })}
                    >
                      {busy === `razorpay-${inv.id}` ? "Creating…" : <><CreditCard className="h-3.5 w-3.5" /> Razorpay link</>}
                    </button>
                    {inv.razorpay_link && (
                      <a
                        href={inv.razorpay_link}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        Open link
                      </a>
                    )}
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
            Razorpay links are created from unpaid invoices when production Razorpay keys and currency are configured.
          </p>
          <a href={`/projects/${p.id}/proof`} className="mt-3 inline-flex text-sm font-medium text-iris-pulse hover:underline">
            View / print proof packet →
          </a>
          <p className="mt-2 text-xs text-zinc-500">Scopease records agreements and payment status; it does not guarantee payment or replace a contract or escrow.</p>
        </Card>
      </div>

      {!p.archived && (
        <Card className="border-red-200 bg-red-50/70">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-red-950">Move project to bin</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-red-800">
                This hides the project from your normal dashboard, but Scopease keeps the retained record for proof, invoices, messages, and safety.
              </p>
            </div>
            <button
              disabled={busy !== null}
              className="rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={() => {
                const confirmed = window.confirm("Move this project to the bin? It will disappear from your normal dashboard, but Scopease will keep the retained record for proof and safety.");
                if (confirmed) call("archive", `/api/projects/${p.id}/archive`, { method: "POST" });
              }}
            >
              {busy === "archive" ? "Moving…" : "Move to bin"}
            </button>
          </div>
        </Card>
      )}
      {requote && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/45 px-4 py-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="requote-title">
          <form
            className="w-full max-w-lg rounded-[28px] border border-white/60 bg-[#fbf8f2] p-5 shadow-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              call(`requote-${requote.id}`, `/api/changes/${requote.id}/requote`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title: requote.title,
                  description: requote.description,
                  extra_cost_usd: Number(requote.extra_cost_usd),
                  extra_days: Number(requote.extra_days),
                  link_expiry_days: Number(requote.link_expiry_days),
                }),
              });
              setRequote(null);
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-[#81877f]">Website re-quote</p>
                <h2 id="requote-title" className="mt-1 text-xl font-semibold text-[#17221d]">Send updated quote</h2>
                <p className="mt-1 text-sm text-[#4d5650]">Update the price, timing, and link expiry before sending the client a fresh approval link.</p>
              </div>
              <button type="button" className="rounded-full border border-[rgba(23,34,29,.12)] bg-white px-3 py-1 text-sm font-semibold text-[#4d5650] hover:bg-[#f4f0e8]" onClick={() => setRequote(null)}>
                Close
              </button>
            </div>
            <div className="mt-4 grid gap-3">
              <input className="rounded-2xl border border-[rgba(23,34,29,.14)] bg-white px-3 py-2.5 text-sm" value={requote.title} onChange={(event) => setRequote({ ...requote, title: event.target.value })} required />
              <textarea className="min-h-24 rounded-2xl border border-[rgba(23,34,29,.14)] bg-white px-3 py-2.5 text-sm" value={requote.description} onChange={(event) => setRequote({ ...requote, description: event.target.value })} placeholder="What changed?" />
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-medium text-[#4d5650]">
                  Extra cost
                  <input className="mt-1 w-full rounded-2xl border border-[rgba(23,34,29,.14)] bg-white px-3 py-2.5 text-sm" type="number" min="0" step="0.01" value={requote.extra_cost_usd} onChange={(event) => setRequote({ ...requote, extra_cost_usd: event.target.value })} />
                </label>
                <label className="text-xs font-medium text-[#4d5650]">
                  Extra days
                  <input className="mt-1 w-full rounded-2xl border border-[rgba(23,34,29,.14)] bg-white px-3 py-2.5 text-sm" type="number" min="0" step="1" value={requote.extra_days} onChange={(event) => setRequote({ ...requote, extra_days: event.target.value })} />
                </label>
                <label className="text-xs font-medium text-[#4d5650]">
                  Link expires
                  <select className="mt-1 h-10 w-full rounded-2xl border border-[rgba(23,34,29,.14)] bg-white px-3 text-sm" value={requote.link_expiry_days} onChange={(event) => setRequote({ ...requote, link_expiry_days: event.target.value })}>
                    <option value="1">1 day</option>
                    <option value="2">2 days</option>
                    <option value="7">7 days</option>
                    <option value="14">14 days</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="rounded-xl border border-[rgba(23,34,29,.12)] bg-white px-4 py-2 text-sm font-semibold text-[#4d5650] hover:bg-[#f4f0e8]" onClick={() => setRequote(null)}>
                Cancel
              </button>
              <button disabled={busy === `requote-${requote.id}`} className="rounded-xl bg-[#315cff] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2447c9] disabled:cursor-not-allowed disabled:opacity-60">
                {busy === `requote-${requote.id}` ? "Sending..." : "Send re-quote"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
