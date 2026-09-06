import type { Metadata } from "next";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";
import { fmtUSD } from "@/lib/types";
import ChangeDecision from "./decision";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "change") return { title: "Scopease — change order" };
  if (!isSupabaseConfigured()) return { title: "Scopease — change order" };
  let c: { title: string; extra_cost_usd: number; extra_days: number } | null = null;
  try {
    const sb = supabaseAdmin();
    ({ data: c } = await sb.from("change_requests").select("title, extra_cost_usd, extra_days").eq("approval_token", token).single());
  } catch { /* setup hint shown on page body */ }
  const title = c ? `${c.title} — ${fmtUSD(c.extra_cost_usd)} · +${c.extra_days}d` : "Change order approval";
  return {
    title: `Change order: ${title}`,
    description: "Approve or decline this change order with one click. No login needed.",
    openGraph: { title: `Change order: ${title}`, description: "Approve or decline — declined quotes return for re-quote." },
  };
}

export default async function ChangeApproval({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "change")
    return <p className="rounded bg-red-50 p-4 text-sm">Invalid or expired link (14 days). Ask your freelancer for a fresh link.</p>;
  if (!isSupabaseConfigured())
    return <p className="rounded bg-red-50 p-4 text-sm">Supabase not configured — ask your freelancer to finish setup, then request a fresh link.</p>;
  const sb = supabaseAdmin();
  const { data: c } = await sb.from("change_requests").select("*").eq("id", payload.changeId).single();
  if (!c || c.approval_token !== token)
    return <p className="rounded bg-red-50 p-4 text-sm">This link was replaced — please use the latest link.</p>;
  if (c.status === "Approved")
    return <p className="rounded bg-green-50 p-4 text-sm">Already approved {c.decided_at ? new Date(c.decided_at).toLocaleString() : ""} — thank you!</p>;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Change order</h1>
      <div className="rounded border bg-white p-4">
        <p className="font-semibold">{c.title}</p>
        <p className="text-sm">{c.description}</p>
        <p className="mt-2 text-sm">Extra cost: <strong>{fmtUSD(c.extra_cost_usd)}</strong> · Extra time: <strong>+{c.extra_days} days</strong></p>
      </div>
      <ChangeDecision changeId={c.id} token={token} />
    </div>
  );
}
