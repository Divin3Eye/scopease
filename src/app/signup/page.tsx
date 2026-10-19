"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, FileCheck2, MailCheck, Receipt } from "lucide-react";
import { Button, Input, Notice } from "@/components/ui";
import { startProCheckout } from "@/lib/start-pro-checkout";
import { createBrowser, createLinkClient } from "@/lib/supabase-browser";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes("paste-")
);

function SignupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = useMemo(() => (configured ? createBrowser() : null), []);
  const isProPlan = params.get("plan") === "pro";
  const requestedNext = params.get("next") ?? "/dashboard";
  const isApprovalFlow = params.get("context") === "approval" || requestedNext.startsWith("/a/");
  const nextPath = isApprovalFlow ? requestedNext : isProPlan ? "/account/settings?upgrade=start" : requestedNext;
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!configured) return;
    if (!supabase) return;
    supabase.auth.getSession().then(async (result) => {
      if (!result.data.session) return;
      if (isProPlan) {
        try {
          await startProCheckout();
          return;
        } catch {
          router.replace("/account/settings?upgrade=start");
          return;
        }
      }
      router.replace(nextPath);
    });
  }, [isProPlan, nextPath, router, supabase]);

  if (!configured) {
    return (
      <AuthShell eyebrow="New account" title="Create your Scopease account">
        <Notice tone="warn">Supabase is not configured. Add the public Supabase URL and anon key first.</Notice>
      </AuthShell>
    );
  }

  const callbackUrl = () => `${location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { data, error: err } = await createLinkClient().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: callbackUrl() },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    if (!data.session) setSent(true);
    else {
      if (!supabase) return;
      await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });
      if (isProPlan) {
        try {
          await startProCheckout();
          return;
        } catch {
          router.push("/account/settings?upgrade=start");
          return;
        }
      }
      router.push(nextPath);
    }
  }

  return (
    <AuthShell
      eyebrow={isApprovalFlow ? "Client account" : isProPlan ? "Pro workspace" : "New workspace"}
      title={isApprovalFlow ? "Create your client account." : isProPlan ? "Create your account, then start Pro." : "Create your Scopease account."}
      sub={isApprovalFlow ? "Use the invited email so the proposal can unlock after sign-in." : isProPlan ? "Unlimited projects, change orders and approval history for $12/month. Cancel anytime." : "Start with a password so you do not need a magic link every time."}
    >
      {error && <Notice tone="error">{error}</Notice>}
      {sent ? (
        <Notice tone="success">
          <span className="flex items-start gap-2">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Check <strong>{email}</strong> to confirm your account, then you will return to Scopease.
            </span>
          </span>
        </Notice>
      ) : (
        <form onSubmit={signUp} className="space-y-3">
          <Input id="signup-email" label="Email address" type="email" autoComplete="email" placeholder={isApprovalFlow ? "invited@email.com" : "you@studio.com"} value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input id="signup-password" label="Password" type="password" autoComplete="new-password" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
          <Button variant="dark" size="lg" className="w-full" loading={loading}>
            Create account <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      )}
      <p className="text-center text-sm text-[#4d5650]">
        Already have an account?{" "}
        <Link className="font-semibold text-[#315cff] underline-offset-4 hover:underline" href={`/login?next=${encodeURIComponent(nextPath)}${email ? `&email=${encodeURIComponent(email)}` : ""}${isApprovalFlow ? "&context=approval" : ""}${isProPlan ? "&plan=pro" : ""}`}>
          Log in
        </Link>
      </p>
      {isProPlan && !isApprovalFlow && (
        <p className="text-center text-sm text-[#4d5650]">
          <Link className="font-semibold text-[#315cff] underline-offset-4 hover:underline" href="/signup">
            Start on Free instead
          </Link>
        </p>
      )}
    </AuthShell>
  );
}

function AuthShell({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-0 overflow-hidden rounded-[32px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] shadow-[0_4px_10px_rgba(23,34,29,.05),0_26px_64px_rgba(23,34,29,.11)] md:grid-cols-[1fr_0.85fr]">
      <section className="space-y-5 p-6 sm:p-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-[rgba(23,34,29,.16)] bg-white/60 px-3 py-1.5 text-xs font-semibold uppercase text-[#4d5650]">
          <span className="h-2 w-2 rounded-full bg-[#315cff]" />
          {eyebrow}
        </p>
        <div>
          <h1 className="text-4xl font-semibold leading-tight text-[#17221d]">{title}</h1>
          {sub && <p className="mt-2 max-w-md text-sm leading-6 text-[#4d5650]">{sub}</p>}
        </div>
        {children}
      </section>
      <aside className="hidden bg-[#101613] p-8 text-white md:flex md:flex-col md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-white/55">First scope file</p>
          <div className="mt-5 space-y-4 text-sm text-white/70">
            <p className="flex gap-3"><FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-white" /> Create one clear scope before the work starts.</p>
            <p className="flex gap-3"><Receipt className="mt-0.5 h-4 w-4 shrink-0 text-white" /> Turn approved work into a clean invoice trail.</p>
            <p className="flex gap-3"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-white" /> Keep trust tied to a verified account.</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white/8 p-4 text-sm text-white/80">
          Password-first setup makes daily login simple. Magic links stay available when needed.
        </div>
      </aside>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupInner />
    </Suspense>
  );
}
