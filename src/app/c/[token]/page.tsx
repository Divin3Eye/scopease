import type { Metadata } from "next";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { verifyToken } from "@/lib/tokens";
import { fmtUSD } from "@/lib/types";
import ChangeDecision from "./decision";
import { Card, Notice } from "@/components/ui";
import { currentUser, entitledInvite, sameEmail } from "@/lib/approval-security";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  return { title: "Scopease change-order invitation", description: "Sign in and verify your email to review this invitation." };
}

export default async function ChangeApproval({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await entitledInvite(token);
  if (!invite || !invite.change_request_id) return <Notice tone="error">This change-order invitation is invalid, expired, used, or revoked.</Notice>;
  const user = await currentUser();
  if (!user) return <Notice tone="accent">Sign in or create the invited client account before reviewing this change order.</Notice>;
  if (!user.email_confirmed_at || !sameEmail(user.email, invite.intended_email)) return <Notice tone="error">Verify the invited client account before reviewing this change order.</Notice>;
  if (!isSupabaseConfigured())
    return (
      <Notice tone="error">
        Supabase not configured — ask your freelancer to finish setup, then request a fresh link.
      </Notice>
    );
  const sb = supabaseAdmin();
  const { data: c } = await sb.from("change_requests").select("*").eq("id", invite.change_request_id).single();
  if (!c) return <Notice tone="error">This change order is no longer available.</Notice>;
  if (c.status === "Approved")
    return (
      <Notice tone="success">
        Already approved {c.decided_at ? new Date(c.decided_at).toLocaleString() : ""} — thank you!
      </Notice>
    );

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-2">
        <span aria-hidden className="h-2 w-2 rounded-full bg-obsidian-ink" />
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
