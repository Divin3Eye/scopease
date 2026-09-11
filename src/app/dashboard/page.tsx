import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { fmtUSD, PROJECT_SELECT, type Project } from "@/lib/types";
import { Card, EmptyState, Notice, StatusPill } from "@/components/ui";
import DismissibleNotice from "@/components/dismissible-notice";
import { ArrowRight, CheckCircle2, CircleAlert, FileCheck2, FolderKanban, Plus, Receipt, Send } from "lucide-react";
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
  if (!isSupabaseConfigured()) return <div className="mx-auto max-w-6xl space-y-4"><DashboardHeader count={0} /><Notice tone="warn">{setupHint}</Notice></div>;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: projects }, { data: profile }] = await Promise.all([
    sb.from("projects").select(PROJECT_SELECT).eq("owner_id", user.id).order("created_at", { ascending: false }),
    sb.from("profiles").select("plan").eq("id", user.id).single(),
  ]);
  const list = (projects ?? []) as Project[];
  const live = list.filter((project) => !project.archived);
  const needsAttention = live.filter((project) => ["Draft", "Awaiting Approval"].includes(project.status));
  const approvedValue = live.filter((p) => ["Active", "Ready to Invoice", "Completed"].includes(p.status)).reduce((sum, p) => sum + Number(p.base_price_usd), 0);
  const isStarter = profile?.plan !== "pro";

  return <div className="mx-auto max-w-6xl space-y-9 pb-10"><DashboardHeader count={live.length} />
    <section className="grid gap-3 sm:grid-cols-3" aria-label="Workspace summary"><Summary label="Live projects" value={String(live.length)} detail={live.length ? "Across your active work" : "Create your first project"} /><Summary label="Needs attention" value={String(needsAttention.length)} detail={needsAttention.length ? "Decisions to move forward" : "Nothing waiting on you"} warning={needsAttention.length > 0} /><Summary label="Approved value" value={fmtUSD(approvedValue)} detail="Work with a clear yes" /></section>
    {isStarter && live.length >= 1 && <DismissibleNotice><strong>Starter plan:</strong> one active project. Archive a project before starting another.</DismissibleNotice>}
    {list.length === 0 ? <div className="rounded-3xl"><EmptyState icon={<FolderKanban className="h-8 w-8" />} title="Start with the commitment" body="Add a client, write the scope, set the USD price, then send a simple approval link." action={<Link href="/projects/new" className="inline-flex items-center gap-2 rounded-full bg-[#2457e6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"><Plus className="h-4 w-4" /> Create your first project</Link>} /></div> : <>
      <section aria-labelledby="attention-heading"><div className="mb-4 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2457e6]">Your queue</p><h2 id="attention-heading" className="mt-1 text-2xl font-semibold tracking-tight text-[#101828]">Needs attention</h2></div><span className="text-sm text-slate-500">{needsAttention.length} waiting</span></div>{needsAttention.length ? <div className="grid gap-3 lg:grid-cols-2">{needsAttention.map((p) => <DecisionCard key={p.id} project={p} featured />)}</div> : <Card className="flex items-center gap-3 rounded-2xl border-dashed bg-slate-50 py-5"><CheckCircle2 className="h-5 w-5 text-emerald-600" /><div><p className="font-medium text-[#101828]">Your queue is clear.</p><p className="text-sm text-slate-500">Every live project has moved past its next decision.</p></div></Card>}</section>
      <section aria-labelledby="all-projects-heading" className="border-t border-slate-200 pt-8"><div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Portfolio</p><h2 id="all-projects-heading" className="mt-1 text-2xl font-semibold tracking-tight text-[#101828]">All projects</h2></div><Link href="/projects/new" className="hidden items-center gap-1.5 text-sm font-semibold text-[#2457e6] sm:flex">New project <ArrowRight className="h-4 w-4" /></Link></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{list.map((p) => <Link key={p.id} href={`/projects/${p.id}`} className={`group rounded-2xl border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 ${["Draft", "Awaiting Approval"].includes(p.status) ? "border-amber-300 bg-amber-50/30 hover:border-amber-400" : "border-slate-200 hover:border-[#9fb3ff]"}`}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-semibold text-[#101828]">{p.client_name}</p><p className="mt-1 truncate text-xs text-slate-500">{p.client_email}</p></div><StatusPill status={p.status} /></div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-sm"><span className="font-semibold text-[#101828]">{fmtUSD(p.base_price_usd)}</span><span className="text-xs text-slate-500">{p.revisions_used}/{p.revisions_included} revisions <ArrowRight className="ml-1 inline h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span></div></Link>)}</div></section>
    </>}
  </div>;
}

function DashboardHeader({ count }: { count: number }) { return <header className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2457e6]">Workspace</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#101828] sm:text-4xl">Good work needs a clear record.</h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">{count ? `${count} live project${count === 1 ? "" : "s"}. Here is the shortest path to your next decision.` : "Turn a new brief into an approved, invoice-ready commitment."}</p></div><Link href="/projects/new" className="inline-flex items-center gap-2 rounded-full bg-[#101828] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2457e6]"><Plus className="h-4 w-4" /> New project</Link></header>; }
function Summary({ label, value, detail, warning = false }: { label: string; value: string; detail: string; warning?: boolean }) { return <Card className="rounded-xl bg-white px-4 py-3"><div className="flex items-center justify-between gap-3"><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>{warning ? <CircleAlert className="h-3.5 w-3.5 text-amber-500" /> : <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}</div><div className="mt-2 flex items-baseline gap-2"><p className="text-xl font-semibold tracking-[-0.03em] text-[#101828]">{value}</p><p className="truncate text-[11px] text-slate-500">{detail}</p></div></Card>; }
function DecisionCard({ project, featured = false }: { project: Project; featured?: boolean }) { const action = actionFor(project); const Icon = action.icon; return <Link href={`/projects/${project.id}`} className="group block"><Card hover className={featured ? "rounded-2xl border-[#b9c7ff] bg-white p-5" : "rounded-2xl bg-white p-5"}><div className="flex items-start justify-between gap-4"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">{action.hint}</p><h3 className="mt-2 truncate text-lg font-semibold text-[#101828]">{project.client_name}</h3><p className="mt-1 truncate text-sm text-slate-500">{project.client_email} · {fmtUSD(project.base_price_usd)}</p></div><StatusPill status={project.status} /></div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="inline-flex items-center gap-2 text-sm font-semibold text-[#2457e6]"><Icon className="h-4 w-4" /> {action.label}</span><ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#2457e6]" /></div></Card></Link>; }
