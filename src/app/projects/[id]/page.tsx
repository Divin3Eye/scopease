import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { fmtUSD, type ChangeRequest, type Invoice, type Project } from "@/lib/types";
import { redirect } from "next/navigation";
import ProjectActions from "./actions";
import { Card, Notice, StatusPill } from "@/components/ui";
import Link from "next/link";
import ProjectMessages from "@/components/project-messages";

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured())
    return <Notice tone="warn">{setupHint}</Notice>;
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/login");

  const { data: project } = await sb.from("projects").select("id, owner_id, client_name, client_email, scope_text, base_price_usd, currency, revisions_included, revisions_used, status, scope_token, scope_token_expires_at, scope_approved_at, archived, created_at").eq("id", id).single();
  if (!project) return <Notice tone="error">Project not found.</Notice>;
  const p = project as Project;
  const [{ data: changes }, { data: invoices }, { data: proofSnapshots }, { data: proofAudit }, { data: messages }] = await Promise.all([
    sb.from("change_requests").select("id, project_id, title, description, extra_cost_usd, extra_days, status, decline_note, approval_token, approval_token_expires_at, decided_at, declined_at, initiated_by, created_at").eq("project_id", id).order("created_at"),
    sb.from("invoices").select("id, project_id, number, subtotal_usd, tax_percent, total_usd, status, paid_at, paid_by, razorpay_link, created_at").eq("project_id", id).order("created_at", { ascending: false }),
    sb.from("approval_snapshots").select("id, kind, amount_usd, approved_at, storage_path, change_request_id").eq("project_id", id).order("approved_at"),
    sb.from("approval_audit_log").select("id, event_type, created_at, scope_version, change_order_version").eq("project_id", id).order("created_at", { ascending: false }),
    sb.from("project_messages").select("id, author_role, author_name, body, created_at").eq("project_id", id).order("created_at"),
  ]);
  const overRevisions = p.revisions_used > p.revisions_included;

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="text-sm text-zinc-500 hover:text-zinc-900 hover:underline">
        ← Dashboard
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 md:text-3xl">{p.client_name}</h1>
          <p className="text-sm text-zinc-500">
            {p.client_email} · <span className="font-semibold text-zinc-900">{fmtUSD(p.base_price_usd)}</span> USD
          </p>
        </div>
        <StatusPill status={p.status} />
      </div>

      {overRevisions && (
        <Notice tone="warn">
          <strong>Revisions {p.revisions_used}/{p.revisions_included} exceeded</strong> — auto-suggest: log a
          change order below so the extra work is priced.
        </Notice>
      )}

      <Card>
        <h2 className="font-semibold text-zinc-950">Original scope</h2>
        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-50 p-3 text-sm leading-relaxed text-zinc-800">
          {p.scope_text}
        </pre>
        <p className="mt-2 text-xs text-zinc-500">
          Revisions: {p.revisions_used}/{p.revisions_included} ·{" "}
          {p.scope_approved_at
            ? `Approved ${new Date(p.scope_approved_at).toLocaleString()} (approval record saved)`
            : "Not yet approved"}
        </p>
      </Card>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-iris-pulse">Proof record</p>
            <h2 className="mt-1 font-semibold text-zinc-950">Immutable approval history</h2>
            <p className="mt-1 max-w-xl text-sm text-zinc-500">Each approval is saved with its amount and timestamp. This record is the source of truth; PDF export remains a later addition.</p>
          </div>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-600">{proofSnapshots?.length ?? 0} saved record{proofSnapshots?.length === 1 ? "" : "s"}</span>
        </div>
        {proofSnapshots?.length ? <div className="mt-4 space-y-2">{proofSnapshots.map((snapshot) => <div key={snapshot.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-sm"><div><p className="font-medium text-emerald-950">{snapshot.kind === "scope" ? "Original scope approved" : "Change order approved"}</p><p className="mt-0.5 text-xs text-emerald-800/75">{new Date(snapshot.approved_at).toLocaleString()} · approval record saved</p></div><strong className="text-emerald-900">{fmtUSD(snapshot.amount_usd)}</strong></div>)}</div> : <div className="mt-4 rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-500">No approval record exists yet. Once the client gives a verified decision, the saved record will appear here.</div>}
        {proofAudit?.length ? <details className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3"><summary className="cursor-pointer text-sm font-medium text-zinc-800">View audit events ({proofAudit.length})</summary><div className="mt-3 space-y-2">{proofAudit.map((event) => <div key={event.id} className="flex items-center justify-between gap-3 border-t border-zinc-200 pt-2 text-xs text-zinc-500"><span className="font-medium text-zinc-700">{event.event_type.replaceAll("_", " ")}</span><time>{new Date(event.created_at).toLocaleString()}</time></div>)}</div></details> : null}
      </Card>

      <ProjectActions
        project={p}
        changes={(changes ?? []) as ChangeRequest[]}
        invoices={(invoices ?? []) as Invoice[]}
      />
      <ProjectMessages projectId={p.id} initial={messages ?? []} />
    </div>
  );
}
