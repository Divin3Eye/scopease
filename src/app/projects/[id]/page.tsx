import { isSupabaseConfigured, setupHint, supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { fmtUSD, PROJECT_SELECT, type ChangeRequest, type Invoice, type Project } from "@/lib/types";
import { Card, Notice, StatusPill } from "@/components/ui";
import ProjectMessages from "@/components/project-messages";
import { ArrowLeft, CheckCircle2, Clock3, FileCheck2, Receipt } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import ProjectActions from "./actions";

export default async function ProjectDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ approval_sent?: string }>;
}) {
  const { id } = await params;
  const approvalSent = (await searchParams)?.approval_sent;
  if (!isSupabaseConfigured()) return <Notice tone="warn">{setupHint}</Notice>;

  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/login");

  let viewerRole: "freelancer" | "client" = "freelancer";
  let db = sb;
  let { data: project } = await sb.from("projects").select(PROJECT_SELECT).eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!project && user.email) {
    db = supabaseAdmin();
    const clientResult = await db.from("projects").select(PROJECT_SELECT).eq("id", id).eq("client_email", user.email).not("scope_approved_at", "is", null).maybeSingle();
    project = clientResult.data;
    if (project) viewerRole = "client";
  }
  if (!project) return <Notice tone="error">Project not found.</Notice>;

  const p = project as Project;
  const [{ data: changes }, { data: invoices }, { data: proofSnapshots }, { data: proofAudit }, { data: messages }] = await Promise.all([
    db.from("change_requests").select("id, project_id, title, description, extra_cost_usd, extra_days, status, decline_note, approval_token, approval_token_expires_at, decided_at, declined_at, initiated_by, created_at").eq("project_id", id).order("created_at"),
    db.from("invoices").select("id, project_id, number, subtotal_usd, tax_percent, total_usd, status, paid_at, paid_by, razorpay_link, created_at").eq("project_id", id).order("created_at", { ascending: false }),
    db.from("approval_snapshots").select("id, kind, amount_usd, approved_at, storage_path, change_request_id").eq("project_id", id).order("approved_at"),
    db.from("approval_audit_log").select("id, event_type, created_at, scope_version, change_order_version").eq("project_id", id).order("created_at", { ascending: false }),
    db.from("project_messages").select("id, author_role, author_name, body, created_at").eq("project_id", id).order("created_at"),
  ]);

  const projectChanges = (changes ?? []) as ChangeRequest[];
  const projectInvoices = (invoices ?? []) as Invoice[];
  const approvedChanges = projectChanges.filter((change) => change.status === "Approved");
  const unpaidInvoices = projectInvoices.filter((invoice) => invoice.status === "Unpaid");
  const overRevisions = p.revisions_used > p.revisions_included;
  const totalApproved = Number(p.base_price_usd) + approvedChanges.reduce((sum, change) => sum + Number(change.extra_cost_usd), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <ProjectTopBar project={p} totalApproved={totalApproved} savedRecords={proofSnapshots?.length ?? 0} />

      {approvalSent && (
        <Notice tone={approvalSent === "1" ? "success" : "warn"}>
          {approvalSent === "1"
            ? "Project created and 1 approval link has already been sent to the client."
            : "Project created and 1 approval link is ready. Email delivery needs attention."}
        </Notice>
      )}

      {overRevisions && viewerRole === "freelancer" && (
        <Notice tone="warn">
          <strong>Revisions {p.revisions_used}/{p.revisions_included} exceeded.</strong> Log a change order so the extra work is priced before it expands.
        </Notice>
      )}

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <div className="space-y-5">
          <Card className="rounded-[24px] border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-[#81877f]">Original scope</p>
                <h2 className="mt-1 text-xl font-semibold text-[#17221d]">Work agreement</h2>
              </div>
              <span className="rounded-full border border-[rgba(23,34,29,.12)] bg-white/70 px-3 py-1 text-xs font-semibold text-[#4d5650]">
                {p.revisions_used}/{p.revisions_included} revisions
              </span>
            </div>
            <div className="mt-4 max-h-52 overflow-auto rounded-2xl border border-[rgba(23,34,29,.09)] bg-white/70 p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#17221d]">{p.scope_text}</p>
            </div>
            <p className="mt-3 text-xs text-[#4d5650]">
              {p.scope_approved_at ? `Approved ${new Date(p.scope_approved_at).toLocaleString()} with approval record saved.` : "Not yet approved."}
            </p>
          </Card>
          <ProjectMessages projectId={p.id} initial={messages ?? []} />
        </div>

        <aside className="space-y-5">
          <ProofSummary snapshots={proofSnapshots ?? []} auditCount={proofAudit?.length ?? 0} projectId={p.id} />
          <ProjectHealth approvedChanges={approvedChanges.length} unpaidInvoices={unpaidInvoices.length} messages={messages?.length ?? 0} />
        </aside>
      </section>

      <ProjectActions project={p} changes={projectChanges} invoices={projectInvoices} viewerRole={viewerRole} />
    </div>
  );
}

function ProjectTopBar({
  project,
  totalApproved,
  savedRecords,
}: {
  project: Project;
  totalApproved: number;
  savedRecords: number;
}) {
  return (
    <header className="overflow-hidden rounded-[32px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] shadow-[0_4px_10px_rgba(23,34,29,.05),0_26px_64px_rgba(23,34,29,.11)]">
      <div className="border-b border-[rgba(23,34,29,.09)] bg-[#f4f0e8] px-5 py-3">
        <Link href="/dashboard" className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#315cff] underline-offset-4 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>
      </div>
      <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_auto] md:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={project.archived ? "Archived" : project.status} />
            <span className="rounded-full border border-[rgba(23,34,29,.12)] bg-white/70 px-3 py-1 text-xs font-semibold text-[#4d5650]">
              {savedRecords} saved record{savedRecords === 1 ? "" : "s"}
            </span>
          </div>
          <h1 className="mt-3 truncate text-3xl font-semibold text-[#17221d] md:text-4xl">{project.client_name}</h1>
          <p className="mt-1 truncate text-sm text-[#4d5650]">{project.client_email}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:min-w-[420px]">
          <ProjectMetric label="Base scope" value={fmtUSD(project.base_price_usd)} />
          <ProjectMetric label="Approved" value={fmtUSD(totalApproved)} />
          <ProjectMetric label="Deposit" value={project.deposit_amount_usd ? fmtUSD(project.deposit_amount_usd) : "Not set"} />
        </div>
      </div>
    </header>
  );
}

function ProjectMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[rgba(23,34,29,.09)] bg-white/70 p-3">
      <p className="text-xs font-semibold uppercase text-[#81877f]">{label}</p>
      <p className="mt-1 truncate font-semibold text-[#17221d]">{value}</p>
    </div>
  );
}

function ProofSummary({
  snapshots,
  auditCount,
  projectId,
}: {
  snapshots: { id: string; kind: string; amount_usd: number | string; approved_at: string }[];
  auditCount: number;
  projectId: string;
}) {
  return (
    <Card className="rounded-[24px] border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-[#81877f]">Proof record</p>
          <h2 className="mt-1 text-xl font-semibold text-[#17221d]">Saved approvals</h2>
        </div>
        <FileCheck2 className="h-5 w-5 text-[#406b43]" />
      </div>
      <div className="mt-4 space-y-2">
        {snapshots.length ? (
          snapshots.slice(0, 3).map((snapshot) => (
            <div key={snapshot.id} className="rounded-2xl border border-[#cfe2cf] bg-[#f0f7f0] p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-[#17221d]">{snapshot.kind === "scope" ? "Scope approved" : "Change approved"}</span>
                <strong className="text-[#406b43]">{fmtUSD(snapshot.amount_usd)}</strong>
              </div>
              <p className="mt-1 text-xs text-[#4d5650]">{new Date(snapshot.approved_at).toLocaleDateString()} · record added</p>
            </div>
          ))
        ) : (
          <p className="rounded-2xl border border-dashed border-[rgba(23,34,29,.14)] bg-white/60 p-3 text-sm text-[#4d5650]">
            No approval record yet.
          </p>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-[rgba(23,34,29,.09)] pt-3 text-sm">
        <span className="text-[#4d5650]">{auditCount} timeline event{auditCount === 1 ? "" : "s"}</span>
        <Link href={`/projects/${projectId}/proof`} className="font-semibold text-[#315cff] underline-offset-4 hover:underline">
          Print proof
        </Link>
      </div>
    </Card>
  );
}

function ProjectHealth({ approvedChanges, unpaidInvoices, messages }: { approvedChanges: number; unpaidInvoices: number; messages: number }) {
  const rows = [
    { label: "Approved changes", value: approvedChanges, icon: CheckCircle2 },
    { label: "Unpaid invoices", value: unpaidInvoices, icon: Receipt },
    { label: "Messages", value: messages, icon: Clock3 },
  ];
  return (
    <Card className="rounded-[24px] border-[rgba(23,34,29,.09)] bg-[#f4f0e8] p-5">
      <p className="text-xs font-semibold uppercase text-[#81877f]">Project pulse</p>
      <div className="mt-4 grid gap-2">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.label} className="flex items-center justify-between gap-3 rounded-2xl bg-[#fbf8f2] p-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#17221d]">
                <Icon className="h-4 w-4 text-[#315cff]" /> {row.label}
              </span>
              <strong className="text-[#17221d]">{row.value}</strong>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
