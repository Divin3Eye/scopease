import { redirect } from "next/navigation";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { fmtUSD } from "@/lib/types";
import PrintButton from "@/app/invoices/[id]/print-button";

export default async function ProofPacket({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  let db = sb;
  let { data: project } = await sb.from("projects").select("client_name, scope_text, base_price_usd, status, scope_approved_at").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!project && user.email) {
    db = supabaseAdmin();
    const clientResult = await db.from("projects").select("client_name, scope_text, base_price_usd, status, scope_approved_at").eq("id", id).eq("client_email", user.email).not("scope_approved_at", "is", null).maybeSingle();
    project = clientResult.data;
  }
  if (!project) return <p>Project not found.</p>;
  const [{ data: snapshots }, { data: changes }, { data: invoices }, { data: messages }, { data: audit }] = await Promise.all([
    db.from("approval_snapshots").select("kind, amount_usd, approved_at, snapshot_text").eq("project_id", id).order("approved_at"),
    db.from("change_requests").select("title, status, extra_cost_usd, extra_days, created_at").eq("project_id", id).order("created_at"),
    db.from("invoices").select("number, total_usd, status, paid_at, created_at").eq("project_id", id).order("created_at"),
    db.from("project_messages").select("author_role, author_name, body, created_at").eq("project_id", id).order("created_at"),
    db.from("approval_audit_log").select("event_type, scope_version, change_order_version, created_at").eq("project_id", id).order("created_at"),
  ]);
  return <main className="proof-packet mx-auto max-w-3xl space-y-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Scopease proof packet</p><h1 className="mt-2 text-3xl font-bold">{project.client_name}</h1><p className="mt-1 text-sm text-zinc-500">Agreement and payment record · {project.status}</p></div><PrintButton /></div><section><h2 className="font-semibold">Original scope</h2><p className="mt-2 whitespace-pre-wrap rounded-xl bg-zinc-50 p-4 text-sm">{project.scope_text}</p><p className="mt-2 text-sm">{fmtUSD(project.base_price_usd)} USD · {project.scope_approved_at ? `Approved ${new Date(project.scope_approved_at).toLocaleString()}` : "Not approved"}</p></section><section><h2 className="font-semibold">Approval records</h2><div className="mt-2 space-y-2">{(snapshots ?? []).map((s) => <div key={`${s.kind}-${s.approved_at}`} className="rounded-xl border p-3 text-sm"><strong>{s.kind === "scope" ? "Original scope" : "Change order"}</strong> · {fmtUSD(s.amount_usd)} · {new Date(s.approved_at).toLocaleString()}</div>)}</div></section><section><h2 className="font-semibold">Changes and invoices</h2><div className="mt-2 space-y-2 text-sm">{(changes ?? []).map((c) => <p key={`${c.title}-${c.created_at}`}>{c.title} · {c.status} · {fmtUSD(c.extra_cost_usd)} · +{c.extra_days} days</p>)}{(invoices ?? []).map((i) => <p key={i.number}>{i.number} · {fmtUSD(i.total_usd)} · {i.status}{i.paid_at ? ` · paid ${new Date(i.paid_at).toLocaleString()}` : ""}</p>)}</div></section><section><h2 className="font-semibold">Messages and timeline</h2><div className="mt-2 space-y-2 text-sm">{(messages ?? []).map((m) => <p key={`${m.created_at}-${m.author_name}`}>{new Date(m.created_at).toLocaleString()} · <strong>{m.author_name}</strong>: {m.body}</p>)}{(audit ?? []).map((a) => <p key={`${a.created_at}-${a.event_type}`}>{new Date(a.created_at).toLocaleString()} · {a.event_type.replaceAll("_", " ")}</p>)}</div></section><p className="border-t pt-4 text-xs text-zinc-500">This packet records agreements and payment status. It does not guarantee payment or replace a contract or escrow service.</p></main>;
}
