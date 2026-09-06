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
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98]"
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
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600"
          >
            <StatusPill status={s} />
            <span className="font-semibold text-zinc-900">{list.filter((p) => p.status === s).length}</span>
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
              className="inline-flex items-center gap-2 rounded-xl bg-lime-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-lime-400"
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
                  <strong className="truncate text-zinc-950">{p.client_name}</strong>
                  <StatusPill status={p.status} />
                </div>
                <p className="text-sm text-zinc-500">{p.client_email}</p>
                <p className="text-sm text-zinc-700">
                  <span className="font-semibold text-zinc-950">{fmtUSD(p.base_price_usd)}</span>
                  <span className="text-zinc-400"> · </span>
                  Revisions {p.revisions_used}/{p.revisions_included}
                  {p.archived && <span className="text-zinc-400"> · archived</span>}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
