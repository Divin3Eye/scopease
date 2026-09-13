import { isSupabaseConfigured, setupHint, supabaseServer } from "@/lib/supabase";
import { Notice } from "@/components/ui";
import SetPasswordCard from "@/components/set-password-card";
import { PLAN_LABELS, type Plan } from "@/lib/types";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AccountSettings() {
  if (!isSupabaseConfigured()) return <Notice tone="warn">{setupHint}</Notice>;

  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();

  if (!user) redirect("/login?next=/account/settings");

  const { data: profile } = await sb.from("profiles").select("plan").eq("id", user.id).single();
  const plan = (profile?.plan === "pro" ? "pro" : "free") satisfies Plan;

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
        <p className="text-xs font-semibold uppercase text-[#81877f]">Subscription</p>
        <h2 className="mt-1 text-xl font-semibold text-[#17221d]">{PLAN_LABELS[plan]} workspace</h2>
        <p className="mt-1 text-sm leading-6 text-[#4d5650]">
          {plan === "pro" ? "Unlimited active projects are enabled for this account." : "Starter includes one active project. Archive one before starting another."}
        </p>
      </section>
      <SetPasswordCard />
    </div>
  );
}
