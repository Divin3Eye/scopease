import type { Metadata } from "next";
import Link from "next/link";
import { currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";
import { supabaseAdmin } from "@/lib/supabase";
import { fmtUSD } from "@/lib/types";
import ApproveButton from "./approve-button";
import ClientChangeForm from "./client-change-form";
import { Card, Notice } from "@/components/ui";
import ProjectMessages from "@/components/project-messages";

export const metadata: Metadata = {
  title: "Review and approve | Scopease",
  description: "Review and approve project scope on Scopease.",
  robots: "noindex",
};

export default async function ScopeApproval({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await entitledInvite(token);
  if (!invite) return <Notice tone="error">This approval invitation is invalid, expired, used, or revoked.</Notice>;
  const user = await currentUser();
  const next = `/a/${encodeURIComponent(token)}`;
  const loginHref = `/login?next=${encodeURIComponent(next)}&email=${encodeURIComponent(invite.intended_email)}&context=approval`;
  const signupHref = `/signup?next=${encodeURIComponent(next)}&email=${encodeURIComponent(invite.intended_email)}&context=approval`;
  if (!user) return <ApprovalOnboarding email={invite.intended_email} loginHref={loginHref} signupHref={signupHref} />;
  if (!user.email_confirmed_at) return <ApprovalOnboarding email={invite.intended_email} loginHref={loginHref} signupHref={signupHref} needsVerification />;
  if (!sameEmail(user.email, invite.intended_email)) return <Notice tone="error">This approval invitation is assigned to a different client account.</Notice>;
  const { data: p } = await supabaseAdmin().from("projects").select("id, client_name, base_price_usd, revisions_included, scope_text, scope_approved_at").eq("id", invite.project_id).single();
  if (!p) return <Notice tone="error">This approval is no longer available.</Notice>;
  const { data: messages } = await supabaseAdmin().from("project_messages").select("id, author_role, author_name, body, created_at").eq("project_id", p.id).order("created_at");
  if (p.scope_approved_at) return <div className="mx-auto max-w-lg space-y-4"><Notice tone="success">This scope has already been approved.</Notice><ClientChangeForm projectId={p.id} token={token} /><ProjectMessages projectId={p.id} token={token} initial={messages ?? []} /></div>;
  return <div className="mx-auto max-w-lg space-y-4"><p className="text-sm font-semibold text-zinc-500">Scopease · verified client approval</p><h1 className="text-2xl font-bold tracking-tight text-zinc-950">Review your project scope</h1><Card><p className="text-sm text-zinc-500">Project total: <strong className="text-zinc-950">{fmtUSD(p.base_price_usd)}</strong> (USD)</p><pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-50 p-3 text-sm leading-relaxed text-zinc-800">{p.scope_text}</pre><p className="mt-2 text-sm text-zinc-600">Includes {p.revisions_included} revisions.</p></Card><Notice tone="accent">Your verified client account is required to approve, reject, or request changes.</Notice><ApproveButton projectId={p.id} token={token} /><ClientChangeForm projectId={p.id} token={token} /><ProjectMessages projectId={p.id} token={token} initial={messages ?? []} /></div>;
}

function ApprovalOnboarding({
  email,
  loginHref,
  signupHref,
  needsVerification = false,
}: {
  email: string;
  loginHref: string;
  signupHref: string;
  needsVerification?: boolean;
}) {
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <p className="text-sm font-semibold text-zinc-500">Scopease · client approval</p>
      <h1 className="text-3xl font-bold tracking-tight text-zinc-950">Review this proposal with your invited email.</h1>
      <Card className="space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-400">Invited client</p>
          <p className="mt-1 break-all text-sm font-semibold text-zinc-950">{email}</p>
        </div>
        <div className="grid gap-3 text-sm text-zinc-600">
          <p>1. Sign in or create your client account with this email.</p>
          <p>2. Verify your email if Scopease asks for it.</p>
          <p>3. You will return here to review and approve the proposal.</p>
        </div>
        <Link
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          href={loginHref}
        >
          Log in and continue
        </Link>
        <Link
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl border border-zinc-200 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:border-zinc-950"
          href={signupHref}
        >
          Create client account
        </Link>
      </Card>
      {needsVerification ? (
        <Notice tone="warn">Please verify your email first. After verification, this approval page will unlock.</Notice>
      ) : (
        <Notice tone="accent">For your protection, only the invited email can approve this proposal.</Notice>
      )}
    </div>
  );
}
