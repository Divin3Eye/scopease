import type { Metadata } from "next";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";
import { fmtUSD } from "@/lib/types";
import ApproveButton from "./approve-button";
import ClientChangeForm from "./client-change-form";
import { Card, Notice } from "@/components/ui";

function BadLink({ msg }: { msg: string }) {
  return <Notice tone="error">{msg}</Notice>;
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "scope") return { title: "Scopease — approval link" };
  if (!isSupabaseConfigured()) return { title: "Scopease — approval link" };
  let p: { client_name: string; base_price_usd: number } | null = null;
  try {
    const sb = supabaseAdmin();
    ({ data: p } = await sb.from("projects").select("client_name, base_price_usd").eq("scope_token", token).single());
  } catch {
    /* setup hint shown on page body */
  }
  return {
    title: p ? `Approve scope: ${p.client_name} — ${fmtUSD(p.base_price_usd)}` : "Approve your project scope",
    description: "Review and approve your project scope with one click. No login needed.",
    openGraph: {
      title: p ? `Project scope for ${p.client_name} — ${fmtUSD(p.base_price_usd)}` : "Project scope approval",
      description: "One-click scope approval. Anything after this approval will be quoted separately.",
    },
  };
}

export default async function ScopeApproval({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const payload = verifyToken(token);
  if (!payload || payload.kind !== "scope")
    return (
      <BadLink msg="This link is invalid or expired (links last 14 days). Ask your freelancer for a fresh link." />
    );

  if (!isSupabaseConfigured())
    return (
      <BadLink msg="Supabase not configured — ask your freelancer to finish setup (see SETUP.md), then request a fresh link." />
    );

  const sb = supabaseAdmin();
  const { data: p } = await sb.from("projects").select("*").eq("id", payload.projectId).single();
  if (!p || p.scope_token !== token)
    return <BadLink msg="This link was replaced by a newer one — please use the latest link." />;
  if (p.scope_token_expires_at && new Date(p.scope_token_expires_at) < new Date())
    return <BadLink msg="This link expired after 14 days. Ask your freelancer to resend it." />;
  if (p.scope_approved_at)
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Notice tone="success">Already approved on {new Date(p.scope_approved_at).toLocaleString()} — thank you! A frozen approval record is saved.</Notice>
        <ClientChangeForm projectId={p.id} token={token} />
      </div>
    );

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-2">
        <span aria-hidden className="h-2 w-2 rounded-full bg-obsidian-ink" />
        <p className="text-sm font-semibold text-zinc-500">Scopease · client approval</p>
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-zinc-950 md:text-3xl">Approve your project scope</h1>
      <Card>
        <p className="text-sm text-zinc-500">
          Client: <span className="font-medium text-zinc-900">{p.client_name}</span> · Price:{" "}
          <strong className="text-zinc-950">{fmtUSD(p.base_price_usd)}</strong> (USD)
        </p>
        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-50 p-3 text-sm leading-relaxed text-zinc-800">
          {p.scope_text}
        </pre>
        <p className="mt-2 text-sm text-zinc-600">Includes {p.revisions_included} revisions.</p>
      </Card>
      <Notice tone="accent">Anything after this approval will be quoted separately.</Notice>
      <ApproveButton projectId={p.id} token={token} />
      <p className="text-center text-xs text-zinc-400">No login needed · link expires after 14 days</p>
    </div>
  );
}
