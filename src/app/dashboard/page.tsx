import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { STATUSES, fmtUSD, type Project } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  if (!isSupabaseConfigured())
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="rounded bg-amber-50 p-3 text-sm">{setupHint}</p>
      </div>
    );
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: projects } = await sb
    .from("projects").select("*").eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const list = (projects ?? []) as Project[];
  const active = list.filter((p) => !p.archived).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <a href="/projects/new" className="rounded bg-black px-4 py-2 text-sm text-white">+ New project</a>
      </div>
      {active >= 1 && (
        <p className="rounded bg-amber-50 p-3 text-sm">
          Free tier: 1 active project. Archive a project to start a new one.
        </p>
      )}
      <div className="flex flex-wrap gap-2 text-xs">
        {STATUSES.map((s) => (
          <span key={s} className="rounded-full border px-3 py-1">{s}: {list.filter((p) => p.status === s).length}</span>
        ))}
      </div>
      <div className="grid gap-3">
        {list.map((p) => (
          <a key={p.id} href={`/projects/${p.id}`} className="rounded border bg-white p-4 hover:shadow">
            <div className="flex items-center justify-between">
              <strong>{p.client_name}</strong>
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs">{p.status}</span>
            </div>
            <p className="text-sm text-zinc-600">{fmtUSD(p.base_price_usd)} · Revisions {p.revisions_used}/{p.revisions_included}</p>
          </a>
        ))}
        {list.length === 0 && <p className="text-sm text-zinc-500">No projects yet — create your first one.</p>}
      </div>
    </div>
  );
}
