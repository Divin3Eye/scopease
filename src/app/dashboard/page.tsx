import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { STATUSES, fmtUSD, type Project } from "@/lib/types";
import { redirect } from "next/navigation";
import { Card, EmptyState, Notice, PageHeader, StatusPill } from "@/components/ui";
import { FolderKanban, Plus } from "lucide-react";
import Link from "next/link";

export default async function Dashboard() {
  if (!isSupabaseConfigured())
    return (
      <div className="space-y-4">
        <PageHeader title="Dashboard" sub="Your projects, statuses, and money in flight." />
        <Notice tone="warn">{setupHint}</Notice>
      </div>
    );
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: projects } = await sb
    .from("projects")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const list = (projects ?? []) as Project[];
  const active = list.filter((p) => !p.archived).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Dashboard"
        sub={`${active} active project${active === 1 ? "" : "s"} · Free tier allows 1 active project.`}
        actions={
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-carbon"
          >
            <Plus className="h-4 w-4" /> New project
          </Link>
        }
      />

      {active >= 1 && (
        <Notice tone="warn">
          <strong>Free tier: 1 active project.</strong> Archive a project to start a new one.
        </Notice>
      )}

      <div className="flex flex-wrap gap-2" aria-label="Status counts">
        {STATUSES.map((s) => (
          <span
            key={s}
            className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink/10 bg-canvas px-3 py-1 text-xs text-fog"
          >
            <StatusPill status={s} />
            <span className="font-medium text-obsidian-ink">{list.filter((p) => p.status === s).length}</span>
          </span>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-8 w-8" />}
          title="No projects yet"
          body="Create your first project: add the client, paste the scope, set the USD price — then send the approval link."
          action={
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 rounded-full bg-obsidian-ink px-5 py-2.5 text-sm font-medium text-white transition hover:bg-carbon"
            >
              <Plus className="h-4 w-4" /> Create your first project
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} className="block">
              <Card hover className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <strong className="truncate text-obsidian-ink">{p.client_name}</strong>
                  <StatusPill status={p.status} />
                </div>
                <p className="text-sm text-fog">{p.client_email}</p>
                <p className="text-sm text-fog">
                  <span className="font-medium text-obsidian-ink">{fmtUSD(p.base_price_usd)}</span>
                  <span className="text-ash"> · </span>
                  Revisions {p.revisions_used}/{p.revisions_included}
                  {p.archived && <span className="text-fog"> · archived</span>}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
