import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { fmtUSD, type Project } from "@/lib/types";
import { Card, EmptyState, Notice, PageHeader, StatusPill } from "@/components/ui";
import { ArrowRight, FileCheck2, FolderKanban, Plus, Receipt, Send } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

const actionFor = (project: Project) => {
  if (project.status === "Draft") return { label: "Send approval", hint: "Scope is ready to share", icon: Send };
  if (project.status === "Awaiting Approval") return { label: "Follow up", hint: "Waiting on client approval", icon: Send };
  if (project.status === "Ready to Invoice") return { label: "Create invoice", hint: "Approved work is ready", icon: Receipt };
  if (project.status === "Active") return { label: "Quote a change", hint: "Keep extra work explicit", icon: FileCheck2 };
  return { label: "View receipt", hint: "Project complete", icon: Receipt };
};

export default async function Dashboard() {
  if (!isSupabaseConfigured()) {
    return <div className="space-y-4"><PageHeader title="Your work" sub="Decisions, approvals, and invoices in one calm place." /><Notice tone="warn">{setupHint}</Notice></div>;
  }
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: projects } = await sb.from("projects").select("*").eq("owner_id", user.id).order("created_at", { ascending: false });

  const list = (projects ?? []) as Project[];
  const live = list.filter((project) => !project.archived);
  const needsAttention = live.filter((project) => ["Draft", "Awaiting Approval"].includes(project.status));
  const ready = live.filter((project) => ["Active", "Ready to Invoice"].includes(project.status));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Approval ledger"
        title="Your work, with a clear next move."
        sub={live.length ? `${live.length} live project${live.length === 1 ? "" : "s"}. Start with the decisions that unblock payment.` : "Turn a new brief into an approved, invoice-ready commitment."}
        actions={<Link href="/projects/new" className="inline-flex items-center gap-2 rounded-full bg-iris-pulse px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"><Plus className="h-4 w-4" /> New project</Link>}
      />

      {live.length >= 1 && <Notice tone="warn"><strong>Free tier: 1 active project.</strong> Archive a project before starting another.</Notice>}

      {list.length === 0 ? (
        <EmptyState icon={<FolderKanban className="h-8 w-8" />} title="Start with the commitment" body="Add a client, write the scope, set the USD price, then send a simple approval link." action={<Link href="/projects/new" className="inline-flex items-center gap-2 rounded-full bg-iris-pulse px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"><Plus className="h-4 w-4" /> Create your first project</Link>} />
      ) : (
        <>
          <section aria-labelledby="attention-heading">
            <div className="mb-3 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-iris-pulse">Act now</p><h2 id="attention-heading" className="font-display text-2xl text-obsidian-ink">Needs your attention</h2></div><span className="text-sm text-fog">{needsAttention.length} decision{needsAttention.length === 1 ? "" : "s"} waiting</span></div>
            {needsAttention.length ? <div className="grid gap-3 lg:grid-cols-2">{needsAttention.map((project) => <DecisionCard key={project.id} project={project} featured />)}</div> : <Card className="flex items-center gap-3 border-dashed bg-canvas/70 py-5"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><FileCheck2 className="h-4 w-4" /></span><div><p className="font-medium text-obsidian-ink">Nothing waiting on you.</p><p className="text-sm text-fog">Every live scope has moved past its first decision.</p></div></Card>}
          </section>

          <section aria-labelledby="ready-heading">
            <div className="mb-3 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-fog">Move work forward</p><h2 id="ready-heading" className="font-display text-2xl text-obsidian-ink">Ready to move</h2></div><span className="text-sm text-fog">{ready.length} active or invoice-ready</span></div>
            {ready.length ? <div className="grid gap-3 lg:grid-cols-2">{ready.map((project) => <DecisionCard key={project.id} project={project} />)}</div> : <Card className="border-dashed bg-canvas/70 py-5 text-sm text-fog">Approved scope and invoice-ready projects will appear here.</Card>}
          </section>

          <section aria-labelledby="all-projects-heading" className="border-t border-obsidian-ink/10 pt-7">
            <div className="mb-3"><p className="text-xs font-bold uppercase tracking-[0.16em] text-fog">Portfolio</p><h2 id="all-projects-heading" className="font-display text-2xl text-obsidian-ink">All projects</h2></div>
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">{list.map((project) => <Link key={project.id} href={`/projects/${project.id}`} className="group rounded-xl border border-obsidian-ink/10 bg-canvas p-4 transition hover:border-iris-pulse/40 hover:shadow-sm"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-medium text-obsidian-ink">{project.client_name}</p><p className="mt-0.5 truncate text-sm text-fog">{project.client_email}</p></div><StatusPill status={project.status} /></div><div className="mt-4 flex items-center justify-between border-t border-obsidian-ink/10 pt-3 text-sm"><span className="font-medium text-obsidian-ink">{fmtUSD(project.base_price_usd)}</span><span className="text-fog">{project.revisions_used}/{project.revisions_included} revisions <ArrowRight className="ml-1 inline h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span></div></Link>)}</div>
          </section>
        </>
      )}
    </div>
  );
}

function DecisionCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const action = actionFor(project); const Icon = action.icon;
  return <Link href={`/projects/${project.id}`} className="group block"><Card hover className={featured ? "border-iris-pulse/25 bg-white" : "bg-canvas"}><div className="flex items-start justify-between gap-4"><div className="min-w-0"><p className="text-xs font-medium uppercase tracking-[0.14em] text-fog">{action.hint}</p><h3 className="mt-1 truncate text-lg font-medium text-obsidian-ink">{project.client_name}</h3><p className="mt-1 truncate text-sm text-fog">{project.client_email} · {fmtUSD(project.base_price_usd)}</p></div><StatusPill status={project.status} /></div><div className="mt-5 flex items-center justify-between border-t border-obsidian-ink/10 pt-4"><span className="inline-flex items-center gap-2 text-sm font-medium text-iris-pulse"><Icon className="h-4 w-4" /> {action.label}</span><ArrowRight className="h-4 w-4 text-fog transition group-hover:translate-x-1 group-hover:text-iris-pulse" /></div></Card></Link>;
}
