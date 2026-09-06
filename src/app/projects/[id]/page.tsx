import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { fmtUSD, type ChangeRequest, type Invoice, type Project } from "@/lib/types";
import { redirect } from "next/navigation";
import ProjectActions from "./actions";
import { Card, Notice, StatusPill } from "@/components/ui";
import Link from "next/link";

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured())
    return <Notice tone="warn">{setupHint}</Notice>;
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/login");

  const { data: project } = await sb.from("projects").select("*").eq("id", id).single();
  if (!project) return <Notice tone="error">Project not found.</Notice>;
  const p = project as Project;
  const { data: changes } = await sb
    .from("change_requests")
    .select("*")
    .eq("project_id", id)
    .order("created_at");
  const { data: invoices } = await sb
    .from("invoices")
    .select("*")
    .eq("project_id", id)
    .order("created_at", { ascending: false });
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
            ? `Approved ${new Date(p.scope_approved_at).toLocaleString()} (frozen snapshot saved)`
            : "Not yet approved"}
        </p>
      </Card>

      <ProjectActions
        project={p}
        changes={(changes ?? []) as ChangeRequest[]}
        invoices={(invoices ?? []) as Invoice[]}
      />
    </div>
  );
}
