import { isSupabaseConfigured, setupHint, supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { fmtUSD, PROJECT_SELECT, type Plan, type Project } from "@/lib/types";
import { Card, EmptyState, Notice, StatusPill } from "@/components/ui";
import DismissibleNotice from "@/components/dismissible-notice";
import DashboardAnnouncements from "@/components/dashboard-announcements";
import DashboardProjectList from "@/components/dashboard-project-list";
import NewProjectButton from "@/components/new-project-button";
import { isScopeaseAdmin } from "@/lib/admin";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  FileCheck2,
  FolderKanban,
  Plus,
  Receipt,
  Send,
  Settings,
} from "lucide-react";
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
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        <DashboardHeader count={0} />
        <Notice tone="warn">{setupHint}</Notice>
      </div>
    );
  }

  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/login");

  const admin = supabaseAdmin();
  const [{ data: projects }, { data: clientProjects }, { data: profile }, { data: notifications }, { data: dismissals }] = await Promise.all([
    sb.from("projects").select(PROJECT_SELECT).eq("owner_id", user.id).order("created_at", { ascending: false }),
    user.email
      ? admin.from("projects").select(PROJECT_SELECT).eq("client_email", user.email).not("scope_approved_at", "is", null).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    sb.from("profiles").select("plan").eq("id", user.id).single(),
    admin.from("dashboard_notifications").select("id, title, body, kind, created_at").eq("active", true).order("created_at", { ascending: false }).limit(5),
    admin.from("dashboard_notification_dismissals").select("notification_id").eq("user_id", user.id),
  ]);

  const plan = (profile?.plan === "pro" ? "pro" : "free") satisfies Plan;
  const merged = new Map<string, Project>();
  ([...(projects ?? []), ...(clientProjects ?? [])] as Project[]).forEach((project) => merged.set(project.id, project));
  const list = [...merged.values()];
  const ownedProjects = (projects ?? []) as Project[];
  const live = list.filter((project) => !project.archived);
  const needsAttention = live.filter((project) => project.status === "Draft" || project.status === "Awaiting Approval");
  const approved = live.filter((project) => ["Active", "Ready to Invoice", "Completed"].includes(project.status));
  const approvedValue = approved.reduce((sum, project) => sum + Number(project.base_price_usd), 0);
  const isStarter = plan !== "pro";
  const upgradeBlocked = isStarter && ownedProjects.length >= 1;
  const dismissed = new Set((dismissals ?? []).map((item) => item.notification_id));
  const visibleNotifications = (notifications ?? []).filter((item) => item.kind === "forever" || !dismissed.has(item.id));
  const canCreateNotifications = isScopeaseAdmin(user.email);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <DashboardHeader count={live.length} upgradeBlocked={upgradeBlocked} />
      <DashboardAnnouncements initial={visibleNotifications} canCreate={canCreateNotifications} showComposer={false} />

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Workspace summary">
        <Summary label="Live projects" value={String(live.length)} detail={live.length ? "Active files" : "Ready to start"} tone="blue" />
        <Summary label="Needs attention" value={String(needsAttention.length)} detail={needsAttention.length ? "Open decisions" : "Queue clear"} tone={needsAttention.length ? "orange" : "green"} />
        <Summary label="Approved value" value={fmtUSD(approvedValue)} detail="Ready to defend" tone="green" />
      </section>

      {upgradeBlocked && (
        <DismissibleNotice>
          <strong>Free plan:</strong> one project is in use. Hidden or deleted projects still count. Upgrade to Pro for unlimited projects.
        </DismissibleNotice>
      )}

      {list.length === 0 ? (
        <div className="rounded-[28px]">
          <EmptyState
            icon={<FolderKanban className="h-8 w-8" />}
            title="Start with the commitment"
            body="Add a client, write the scope, set the USD price, then send a simple approval link."
            action={
              <NewProjectButton blocked={upgradeBlocked} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#315cff] px-5 text-sm font-semibold text-white transition hover:bg-[#2447c9]">
                <Plus className="h-4 w-4" /> Create your first project
              </NewProjectButton>
            }
          />
        </div>
      ) : (
        <>
          <section aria-labelledby="attention-heading" className="rounded-[24px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-4 shadow-[0_1px_2px_rgba(23,34,29,.04),0_12px_26px_rgba(23,34,29,.06)]">
            <div className="mb-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-[#c85a1d]">Decision queue</p>
                <h2 id="attention-heading" className="mt-1 text-xl font-semibold text-[#17221d]">Needs attention</h2>
              </div>
              <span className="rounded-full border border-[#ffd0b4] bg-[#fff4ed] px-3 py-1 text-xs font-semibold text-[#c85a1d]">{needsAttention.length} waiting</span>
            </div>
            {needsAttention.length ? (
              <div className="grid gap-3 xl:grid-cols-3">
                {needsAttention.map((project) => <DecisionCard key={project.id} project={project} featured />)}
              </div>
            ) : (
              <Card className="flex items-center gap-3 rounded-2xl border-dashed border-[#cfe2cf] bg-[#f0f7f0] py-5">
                <CheckCircle2 className="h-5 w-5 text-[#406b43]" />
                <div>
                  <p className="font-medium text-[#17221d]">Your queue is clear.</p>
                  <p className="text-sm text-[#4d5650]">Every live project has moved past its next decision.</p>
                </div>
              </Card>
            )}
          </section>

          <DashboardProjectList projects={list} upgradeBlocked={upgradeBlocked} />
        </>
      )}
    </div>
  );
}

function DashboardHeader({ count, upgradeBlocked }: { count: number; upgradeBlocked?: boolean }) {
  return (
    <header className="relative overflow-hidden rounded-[28px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-5 shadow-[0_4px_10px_rgba(23,34,29,.05),0_18px_48px_rgba(23,34,29,.09)] sm:p-6">
      <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(49,92,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(49,92,255,.08)_1px,transparent_1px)] [background-size:32px_32px]" aria-hidden />
      <div className="relative flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="max-w-2xl text-3xl font-semibold leading-tight text-[#17221d] sm:text-4xl">Project command center.</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#4d5650]">
            {count ? `${count} live project${count === 1 ? "" : "s"}. Keep each scope, approval, change, message, and invoice in one calm record.` : "Turn a new brief into an approved, invoice-ready commitment."}
          </p>
        </div>
        <div className="flex flex-wrap items-end justify-end gap-2">
          <Link href="/account/settings" aria-label="Account settings" className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(23,34,29,.12)] bg-white/80 px-4 text-sm font-semibold text-[#17221d] transition hover:bg-white">
            <Settings className="h-4 w-4" /> Settings
          </Link>
          <NewProjectButton blocked={Boolean(upgradeBlocked)} className="inline-flex min-h-12 min-w-40 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#315cff] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(49,92,255,.26)] transition hover:-translate-y-0.5 hover:bg-[#2447c9]">
            <Plus className="h-4 w-4" /> New project
          </NewProjectButton>
        </div>
      </div>
    </header>
  );
}

function Summary({ label, value, detail, tone }: { label: string; value: string; detail: string; tone: "blue" | "orange" | "green" }) {
  const tones = {
    blue: "bg-[#e4e9ff] text-[#2447c9]",
    orange: "bg-[#ffe7d7] text-[#c85a1d]",
    green: "bg-[#e5efe5] text-[#406b43]",
  };
  return (
    <Card className="rounded-[20px] border-[rgba(23,34,29,.09)] bg-[#fbf8f2] px-4 py-3 shadow-[0_1px_2px_rgba(23,34,29,.04),0_12px_26px_rgba(23,34,29,.06)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase text-[#81877f]">{label}</p>
        <span className={`flex h-7 w-7 items-center justify-center rounded-full ${tones[tone]}`}>
          {tone === "orange" ? <CircleAlert className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <p className="text-xl font-semibold text-[#17221d]">{value}</p>
        <p className="truncate text-xs text-[#4d5650]">{detail}</p>
      </div>
    </Card>
  );
}

function DecisionCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const action = actionFor(project);
  const Icon = action.icon;
  return (
    <Link href={`/projects/${project.id}`} className="group block">
      <Card hover className={featured ? "rounded-[24px] border-[#ffd0b4] bg-[#fff4ed] p-5" : "rounded-[24px] bg-[#fbf8f2] p-5"}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase text-[#c85a1d]">{action.hint}</p>
            <h3 className="mt-2 truncate text-lg font-semibold text-[#17221d]">{project.client_name}</h3>
            <p className="mt-1 truncate text-sm text-[#4d5650]">{project.client_email} · {fmtUSD(project.base_price_usd)}</p>
          </div>
          <StatusPill status={project.status} />
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-[rgba(23,34,29,.09)] pt-4">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#315cff]">
            <Icon className="h-4 w-4" /> {action.label}
          </span>
          <ArrowRight className="h-4 w-4 text-[#81877f] transition group-hover:translate-x-1 group-hover:text-[#315cff]" />
        </div>
      </Card>
    </Link>
  );
}
