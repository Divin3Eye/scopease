import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { fmtUSD } from "@/lib/types";
import { redirect } from "next/navigation";
import PrintButton from "./print-button";
import { Card, Notice, StatusPill } from "@/components/ui";
import Link from "next/link";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured()) return <Notice tone="warn">{setupHint}</Notice>;
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: inv } = await sb.from("invoices").select("*").eq("id", id).single();
  if (!inv) return <Notice tone="error">Invoice not found.</Notice>;
  const { data: project } = await sb.from("projects").select("*").eq("id", inv.project_id).single();
  const { data: changes } = await sb
    .from("change_requests")
    .select("*")
    .eq("project_id", inv.project_id)
    .eq("status", "Approved");

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        href={project ? `/projects/${project.id}` : "/dashboard"}
        className="text-sm text-zinc-500 hover:text-zinc-900 hover:underline"
      >
        ← Back to project
      </Link>
      <Card className="p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-zinc-500">
              <span aria-hidden className="h-2 w-2 rounded-full bg-obsidian-ink" /> Scopease invoice
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950">{inv.number}</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Billed to <span className="font-medium text-zinc-800">{project?.client_name}</span> (
              {project?.client_email})
            </p>
          </div>
          <StatusPill status={inv.status} />
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-zinc-400">
                <th scope="col" className="py-2 font-semibold">Item</th>
                <th scope="col" className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-zinc-100">
                <td className="py-2.5 text-zinc-700">Original scope</td>
                <td className="py-2.5 text-right font-medium text-zinc-950">
                  {fmtUSD(project?.base_price_usd ?? 0)}
                </td>
              </tr>
              {(changes ?? []).map((c) => (
                <tr key={c.id} className="border-t border-zinc-100">
                  <td className="py-2.5 text-zinc-700">{c.title}</td>
                  <td className="py-2.5 text-right font-medium text-zinc-950">{fmtUSD(c.extra_cost_usd)}</td>
                </tr>
              ))}
              <tr className="border-t border-zinc-100">
                <td className="py-2.5 text-zinc-500">Subtotal</td>
                <td className="py-2.5 text-right text-zinc-800">{fmtUSD(inv.subtotal_usd)}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-zinc-500">GST/tax ({inv.tax_percent}%)</td>
                <td className="py-2.5 text-right text-zinc-800">
                  {fmtUSD(Number(inv.total_usd) - Number(inv.subtotal_usd))}
                </td>
              </tr>
              <tr className="border-t-2 border-zinc-950 font-bold">
                <td className="py-3 text-zinc-950">Total (USD)</td>
                <td className="py-3 text-right text-zinc-950">{fmtUSD(inv.total_usd)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {inv.status === "Paid" && (
          <Notice tone="success" className="mt-4">
            Paid {inv.paid_at ? new Date(inv.paid_at).toLocaleString() : ""} · logged by {inv.paid_by}
          </Notice>
        )}
        <p className="mt-4 text-xs text-zinc-500">
          Razorpay payment link (Phase 2): {inv.razorpay_link ?? "not connected yet — stubbed"}
        </p>
        <div className="no-print mt-3 flex flex-wrap gap-2">
          <button
            disabled
            title="Coming in Phase 2"
            className="cursor-not-allowed rounded-xl border border-zinc-200 px-4 py-2 text-sm text-zinc-400"
          >
            Pay via Razorpay (coming in Phase 2)
          </button>
          <PrintButton />
        </div>
      </Card>
    </div>
  );
}
