import type { Metadata } from "next";
import Link from "next/link";
import { currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";
import { supabaseAdmin } from "@/lib/supabase";
import { fmtUSD } from "@/lib/types";
import ApproveButton from "./approve-button";
import ClientChangeForm from "./client-change-form";
import { Card, Notice } from "@/components/ui";
import ProjectMessages from "@/components/project-messages";

export const metadata: Metadata = { title: "Scopease approval invitation", description: "Sign in and verify your email to review this approval invitation." };

export default async function ScopeApproval({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await entitledInvite(token);
  if (!invite) return <Notice tone="error">This approval invitation is invalid, expired, used, or revoked.</Notice>;
  const user = await currentUser();
  if (!user) return <Notice tone="accent">Sign in or create the invited client account to review this approval. <Link className="underline" href={`/login?next=/a/${encodeURIComponent(token)}`}>Continue to login</Link></Notice>;
  if (!user.email_confirmed_at) return <Notice tone="warn">Verify your email before reviewing this approval. <Link className="underline" href={`/login?next=/a/${encodeURIComponent(token)}`}>Continue to login</Link></Notice>;
  if (!sameEmail(user.email, invite.intended_email)) return <Notice tone="error">This approval invitation is assigned to a different client account.</Notice>;
  const { data: p } = await supabaseAdmin().from("projects").select("id, client_name, base_price_usd, revisions_included, scope_text, scope_approved_at").eq("id", invite.project_id).single();
  if (!p) return <Notice tone="error">This approval is no longer available.</Notice>;
  const { data: messages } = await supabaseAdmin().from("project_messages").select("id, author_role, author_name, body, created_at").eq("project_id", p.id).order("created_at");
  if (p.scope_approved_at) return <div className="mx-auto max-w-lg space-y-4"><Notice tone="success">This scope has already been approved.</Notice><ClientChangeForm projectId={p.id} token={token} /><ProjectMessages projectId={p.id} token={token} initial={messages ?? []} /></div>;
  return <div className="mx-auto max-w-lg space-y-4"><p className="text-sm font-semibold text-zinc-500">Scopease · verified client approval</p><h1 className="text-2xl font-bold tracking-tight text-zinc-950">Review your project scope</h1><Card><p className="text-sm text-zinc-500">Project total: <strong className="text-zinc-950">{fmtUSD(p.base_price_usd)}</strong> (USD)</p><pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-50 p-3 text-sm leading-relaxed text-zinc-800">{p.scope_text}</pre><p className="mt-2 text-sm text-zinc-600">Includes {p.revisions_included} revisions.</p></Card><Notice tone="accent">Your verified client account is required to approve, reject, or request changes.</Notice><ApproveButton projectId={p.id} token={token} /><ClientChangeForm projectId={p.id} token={token} /><ProjectMessages projectId={p.id} token={token} initial={messages ?? []} /></div>;
}
