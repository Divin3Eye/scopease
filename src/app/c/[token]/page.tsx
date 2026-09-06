import type { Metadata } from "next";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";
import { fmtUSD } from "@/lib/types";
import ChangeDecision from "./decision";
import { Card, Notice } from "@/components/ui";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "change") return { title: "Scopease — change order" };
  if (!isSupabaseConfigured()) return { title: "Scopease — change order" };
  let c: { title: string; extra_cost_usd: number; extra_days: number } | null = null;
  try {
    const sb = supabaseAdmin();
    ({ data: c } = await sb
      .from("change_requests")
      .select("title, extra_cost_usd, extra_days")
      .eq("approval_token", token)
      .single());
  } catch {
    /* setup hint shown on page body */
  }
  const title = c ? `${c.title} — ${fmtUSD(c.extra_cost_usd)} · +${c.extra_days}d` : "Change order approval";
  return {
    title: `Change order: ${title}`,
    description: "Approve or decline this change order with one click. No login needed.",
    openGraph: {
      title: `Change order: ${title}`,
      description: "Approve or decline — declined quotes return for re-quote.",
    },
  };
}

export default async function ChangeApproval({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "change")
    return <Notice tone="error">Invalid or expired link (14 days). Ask your freelancer for a fresh link.</Notice>;
  if (!isSupabaseConfigured())
    return (
      <Notice tone="error">
        Supabase not configured — ask your freelancer to finish setup, then request a fresh link.
      </Notice>
    );
  const sb = supabaseAdmin();
  const { data: c } = await sb.from("change_requests").select("*").eq("id", payload.changeId).single();
  if (!c || c.approval_token !== token)
    return <Notice tone="error">This link was replaced — please use the latest link.</Notice>;
  if (c.status === "Approved")
    return (
      <Notice tone="success">
        Already approved {c.decided_at ? new Date(c.decided_at).toLocaleString() : ""} — thank you!
      </Notice>
    );

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-2">
        <span aria-hidden className="h-3.5 w-3.5 rounded-full bg-lime-500 ring-2 ring-lime-200" />
        <p className="text-sm font-semibold text-zinc-500">Scopease · change order</p>
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-zinc-950 md:text-3xl">Change order</h1>
      <Card>
        <p className="font-semibold text-zinc-950">{c.title}</p>
        {c.description && <p className="mt-1 text-sm text-zinc-600">{c.description}</p>}
        <p className="mt-3 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
          Extra cost: <strong className="text-zinc-950">{fmtUSD(c.extra_cost_usd)}</strong> · Extra time:{" "}
          <strong className="text-zinc-950">+{c.extra_days} days</strong>
        </p>
      </Card>
      <ChangeDecision changeId={c.id} token={token} />
      <p className="text-center text-xs text-zinc-400">No login needed · declining sends it back for re-quote</p>
    </div>
  );
}
