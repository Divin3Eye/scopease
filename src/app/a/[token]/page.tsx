import type { Metadata } from "next";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";
import { fmtUSD } from "@/lib/types";
import ApproveButton from "./approve-button";

function badLink(msg: string) {
  return <p className="rounded bg-red-50 p-4 text-sm">{msg}</p>;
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
  } catch { /* setup hint shown on page body */ }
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
    return badLink("This link is invalid or expired (links last 14 days). Ask your freelancer for a fresh link.");

  if (!isSupabaseConfigured())
    return badLink("Supabase not configured — ask your freelancer to finish setup (see SETUP.md), then request a fresh link.");

  const sb = supabaseAdmin();
  const { data: p } = await sb.from("projects").select("*").eq("id", payload.projectId).single();
  if (!p || p.scope_token !== token)
    return <p className="rounded bg-red-50 p-4 text-sm">This link was replaced by a newer one — please use the latest link.</p>;
  if (p.scope_token_expires_at && new Date(p.scope_token_expires_at) < new Date())
    return <p className="rounded bg-red-50 p-4 text-sm">This link expired after 14 days. Ask your freelancer to resend it.</p>;
  if (p.scope_approved_at)
    return <p className="rounded bg-green-50 p-4 text-sm">Already approved on {new Date(p.scope_approved_at).toLocaleString()} — thank you! A frozen copy is saved.</p>;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">Approve your project scope</h1>
      <div className="rounded border bg-white p-4">
        <p className="text-sm text-zinc-500">Client: {p.client_name} · Price: <strong>{fmtUSD(p.base_price_usd)}</strong> (USD)</p>
        <pre className="mt-2 whitespace-pre-wrap text-sm">{p.scope_text}</pre>
        <p className="mt-2 text-sm">Includes {p.revisions_included} revisions.</p>
      </div>
      <p className="text-sm text-zinc-600">Anything after this approval will be quoted separately.</p>
      <ApproveButton projectId={p.id} token={token} />
    </div>
  );
}
