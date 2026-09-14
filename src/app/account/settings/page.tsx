import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { Notice } from "@/components/ui";
import SetPasswordCard from "@/components/set-password-card";
import { fmtUSD, PLAN_LABELS, PROJECT_SELECT, type Plan, type Project } from "@/lib/types";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AccountSettings() {
  if (!isSupabaseConfigured()) return <Notice tone="warn">{setupHint}</Notice>;

  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();

  if (!user) redirect("/login?next=/account/settings");

  const [{ data: profile }, { data: trashedProjects }] = await Promise.all([
    sb.from("profiles").select("plan").eq("id", user.id).single(),
    sb.from("projects").select(PROJECT_SELECT).eq("owner_id", user.id).eq("archived", true).order("created_at", { ascending: false }),
  ]);
  const plan = (profile?.plan === "pro" ? "pro" : "free") satisfies Plan;
  const bin = (trashedProjects ?? []) as Project[];

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href="/dashboard" className="inline-flex text-sm font-semibold text-[#315cff] underline-offset-4 hover:underline">
        Back to dashboard
      </Link>
      <header className="rounded-[28px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-6 shadow-[0_1px_2px_rgba(23,34,29,.04),0_12px_26px_rgba(23,34,29,.06)]">
        <p className="text-xs font-semibold uppercase text-[#81877f]">Account settings</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#17221d]">Manage sign-in access.</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#4d5650]">
          Signed in as <strong>{user.email}</strong>. Add or update your password here whenever you want a faster login.
        </p>
      </header>
      <section className="rounded-[24px] border border-[rgba(23,34,29,.09)] bg-[#f4f0e8] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-[#81877f]">Subscription</p>
            <h2 className="mt-1 text-xl font-semibold text-[#17221d]">{PLAN_LABELS[plan]} workspace</h2>
            <p className="mt-1 text-sm leading-6 text-[#4d5650]">
              {plan === "pro" ? "Unlimited active projects are enabled for this account." : "Starter includes one active project. Archive one before starting another."}
            </p>
          </div>
          {plan === "free" ? (
            <Link href="mailto:hello@scopease.xyz?subject=Upgrade%20Scopease%20workspace" className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-[#315cff] px-5 text-sm font-semibold text-white transition hover:bg-[#2447c9]">
              Upgrade to Pro
            </Link>
          ) : (
            <span className="rounded-full border border-[#cfe2cf] bg-[#f0f7f0] px-3 py-1 text-sm font-semibold text-[#406b43]">
              Pro active
            </span>
          )}
        </div>
      </section>
      <section className="rounded-[24px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-[#81877f]">Bin</p>
            <h2 className="mt-1 text-xl font-semibold text-[#17221d]">Projects hidden from dashboard</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#4d5650]">
              Moving a project to trash only removes it from your normal dashboard. Scopease keeps the retained record for proof, safety, and payment history.
            </p>
          </div>
          <span className="rounded-full border border-[rgba(23,34,29,.12)] bg-[#f4f0e8] px-3 py-1 text-xs font-semibold text-[#4d5650]">
            {bin.length} retained
          </span>
        </div>
        <div className="mt-4 overflow-hidden rounded-[18px] border border-[rgba(23,34,29,.09)]">
          {bin.length ? (
            <div className="divide-y divide-[rgba(23,34,29,.09)]">
              {bin.map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`} className="flex flex-wrap items-center justify-between gap-3 bg-white/55 px-4 py-3 transition hover:bg-white">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#17221d]">{project.client_name}</p>
                    <p className="mt-0.5 truncate text-xs text-[#4d5650]">{project.client_email}</p>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-semibold text-[#17221d]">{fmtUSD(project.base_price_usd)}</span>
                    <span className="font-semibold text-[#315cff]">View record</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="bg-white/55 px-4 py-8 text-center text-sm text-[#4d5650]">
              No projects are in the bin.
            </p>
          )}
        </div>
      </section>
      <SetPasswordCard />
    </div>
  );
}
