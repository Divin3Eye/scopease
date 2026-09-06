import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { fmtUSD, type ChangeRequest, type Invoice, type Project } from "@/lib/types";
import { redirect } from "next/navigation";
import ProjectActions from "./actions";

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured()) return <p className="rounded bg-amber-50 p-3 text-sm">{setupHint}</p>;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");

  const { data: project } = await sb.from("projects").select("*").eq("id", id).single();
  if (!project) return <p>Not found.</p>;
  const p = project as Project;
  const { data: changes } = await sb.from("change_requests").select("*").eq("project_id", id).order("created_at");
  const { data: invoices } = await sb.from("invoices").select("*").eq("project_id", id).order("created_at", { ascending: false });
  const overRevisions = p.revisions_used > p.revisions_included;

  return (
    <div className="space-y-6">
      <a href="/dashboard" className="text-sm text-zinc-500 hover:underline">← Dashboard</a>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{p.client_name}</h1>
          <p className="text-sm text-zinc-600">{p.client_email} · {fmtUSD(p.base_price_usd)} · {p.status}</p>
        </div>
      </div>
      {overRevisions && (
        <p className="rounded bg-amber-50 p-3 text-sm">
          Revisions {p.revisions_used}/{p.revisions_included} exceeded — auto-suggest: log a change order below.
        </p>
      )}
      <section className="rounded border bg-white p-4">
        <h2 className="font-semibold">Original scope</h2>
        <pre className="mt-2 whitespace-pre-wrap text-sm">{p.scope_text}</pre>
        <p className="mt-2 text-xs text-zinc-500">
          Revisions: {p.revisions_used}/{p.revisions_included} ·
          {p.scope_approved_at ? ` Approved ${new Date(p.scope_approved_at).toLocaleString()} (frozen snapshot saved)` : " Not yet approved"}
        </p>
      </section>

      <ProjectActions project={p} changes={(changes ?? []) as ChangeRequest[]} invoices={(invoices ?? []) as Invoice[]} />
    </div>
  );
}
