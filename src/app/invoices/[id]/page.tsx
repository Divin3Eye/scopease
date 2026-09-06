import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { fmtUSD } from "@/lib/types";
import { redirect } from "next/navigation";
import PrintButton from "./print-button";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured()) return <p className="rounded bg-amber-50 p-3 text-sm">{setupHint}</p>;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: inv } = await sb.from("invoices").select("*").eq("id", id).single();
  if (!inv) return <p>Not found.</p>;
  const { data: project } = await sb.from("projects").select("*").eq("id", inv.project_id).single();
  const { data: changes } = await sb.from("change_requests").select("*").eq("project_id", inv.project_id).eq("status", "Approved");

  return (
    <div className="mx-auto max-w-lg space-y-4 rounded border bg-white p-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">{inv.number}</h1>
        <span className="text-sm">{inv.status}</span>
      </div>
      <p className="text-sm text-zinc-600">Billed to {project?.client_name} ({project?.client_email})</p>
      <table className="w-full text-sm">
        <tbody>
          <tr className="border-t"><td className="py-1">Original scope</td><td className="text-right">{fmtUSD(project?.base_price_usd ?? 0)}</td></tr>
          {(changes ?? []).map((c) => (
            <tr key={c.id} className="border-t"><td className="py-1">{c.title}</td><td className="text-right">{fmtUSD(c.extra_cost_usd)}</td></tr>
          ))}
          <tr className="border-t"><td className="py-1">Subtotal</td><td className="text-right">{fmtUSD(inv.subtotal_usd)}</td></tr>
          <tr><td className="py-1">GST/tax ({inv.tax_percent}%)</td><td className="text-right">{fmtUSD(Number(inv.total_usd) - Number(inv.subtotal_usd))}</td></tr>
          <tr className="border-t font-bold"><td className="py-1">Total (USD)</td><td className="text-right">{fmtUSD(inv.total_usd)}</td></tr>
        </tbody>
      </table>
      {inv.status === "Paid" && <p className="text-xs text-zinc-500">Paid {inv.paid_at ? new Date(inv.paid_at).toLocaleString() : ""} · logged by {inv.paid_by}</p>}
      <p className="text-xs text-zinc-500">Razorpay payment link (Phase 2): {inv.razorpay_link ?? "not connected yet — stubbed"}</p>
      <button disabled title="Coming in Phase 2" className="cursor-not-allowed rounded border px-3 py-1 text-sm text-zinc-400">
        Pay via Razorpay (coming in Phase 2)
      </button>
      <PrintButton />
    </div>
  );
}
