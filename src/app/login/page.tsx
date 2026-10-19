"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, FileCheck2, KeyRound, Loader2, MailCheck, Receipt } from "lucide-react";
import { Button, Input, Notice } from "@/components/ui";
import { startProCheckout } from "@/lib/start-pro-checkout";
import { createBrowser, createLinkClient } from "@/lib/supabase-browser";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes("paste-")
);

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = useMemo(() => (configured ? createBrowser() : null), []);

  const isProPlan = params.get("plan") === "pro";
  const requestedNext = params.get("next") ?? "/dashboard";
  const isApprovalFlow = params.get("context") === "approval" || requestedNext.startsWith("/a/");
  const nextPath = isApprovalFlow ? requestedNext : isProPlan ? "/account/settings?upgrade=start" : requestedNext;
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [magicOpen, setMagicOpen] = useState(false);
  const [loading, setLoading] = useState<"none" | "password" | "magic" | "google">("none");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(params.get("error") ?? "");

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

  const friendlyError = (() => {
    if (!error) return "";
    if (/expired|already been used|invalid.*code|code verifier|no_code/i.test(error))
      return "That login link is expired, already used, or was opened in a different browser. Request a fresh link and open it in the same browser.";
    if (error === "not_configured")
      return "Login is not finished on the server yet. The app owner needs to set the Supabase keys.";
    return error;
  })();

  if (!configured) {
    return (
      <AuthShell eyebrow="Account access" title="Freelancer login">
        <Notice tone="warn">
          Supabase is not configured. Add the public Supabase URL and anon key, then restart the dev server.
        </Notice>
      </AuthShell>
    );
  }

  const callbackUrl = () => `${location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  async function signInPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading("password");
    setError("");
    if (!supabase) return;
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading("none");
    if (err) setError(err.message);
    else if (isProPlan) {
      try {
        await startProCheckout();
      } catch {
        router.push("/account/settings?upgrade=start");
      }
    } else router.push(nextPath);
  }

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading("magic");
    setError("");
    const { error: err } = await createLinkClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callbackUrl() },
    });
    setLoading("none");
    if (err) setError(err.message);
    else setSent(true);
  }

  async function signInGoogle() {
    setLoading("google");
    setError("");
    const { error: err } = await createLinkClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });
    setLoading("none");
    if (err) setError(err.message);
  }

  return (
    <AuthShell
      eyebrow={isApprovalFlow ? "Client approval" : "Dashboard access"}
      title={isApprovalFlow ? "Sign in to review this proposal." : "Welcome back to Scopease."}
      sub={isApprovalFlow ? "Use the invited email, then you will return to the exact approval page." : "Password login is the fastest way back to your project file."}
    >
      {friendlyError && <Notice tone="error">{friendlyError}</Notice>}
      {sent ? (
        <div className="space-y-3">
          <Notice tone="success">
            <span className="flex items-start gap-2">
              <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Check <strong>{email}</strong> for the secure sign-in link. Open it in this same browser.
              </span>
            </span>
          </Notice>
          <button
            onClick={() => setSent(false)}
            className="cursor-pointer text-sm font-semibold text-[#315cff] underline-offset-4 hover:underline"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={signInPassword} className="space-y-3">
            <Input id="login-email" label="Email address" type="email" autoComplete="email" placeholder={isApprovalFlow ? "invited@email.com" : "you@studio.com"} value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input id="login-password" label="Password" type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
            <Button variant="dark" size="lg" className="w-full" loading={loading === "password"}>
              <KeyRound className="h-4 w-4" /> Log in
            </Button>
          </form>

          <div className="rounded-2xl border border-[rgba(23,34,29,.09)] bg-[#f4f0e8] p-4">
            <button type="button" onClick={() => setMagicOpen((open) => !open)} className="flex w-full cursor-pointer items-center justify-between gap-3 text-left text-sm font-semibold text-[#17221d]">
              Forgot your password or use magic link
              <ArrowRight className={`h-4 w-4 transition ${magicOpen ? "rotate-90" : ""}`} />
            </button>
            {magicOpen && (
              <form onSubmit={sendMagicLink} className="mt-3 space-y-3">
                <p className="text-xs leading-5 text-[#4d5650]">We will email a secure sign-in link, then bring you back here.</p>
                <Button variant="secondary" size="lg" className="w-full" loading={loading === "magic"}>
                  {loading === "magic" ? "Sending..." : "Send magic link"}
                </Button>
              </form>
            )}
          </div>

          <Button variant="secondary" size="lg" className="w-full" onClick={signInGoogle} loading={loading === "google"}>
            {loading === "google" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continue with Google"}
          </Button>

          <p className="text-center text-sm text-[#4d5650]">
            New to Scopease?{" "}
            <Link className="font-semibold text-[#315cff] underline-offset-4 hover:underline" href={`/signup?next=${encodeURIComponent(nextPath)}${email ? `&email=${encodeURIComponent(email)}` : ""}${isApprovalFlow ? "&context=approval" : ""}${isProPlan ? "&plan=pro" : ""}`}>
              Create an account
            </Link>
          </p>
        </>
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
          <p className="text-xs font-semibold uppercase text-white/55">Scopease account</p>
          <div className="mt-5 space-y-4 text-sm text-white/70">
            <p className="flex gap-3"><FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-white" /> Lock approvals to the right email.</p>
            <p className="flex gap-3"><Receipt className="mt-0.5 h-4 w-4 shrink-0 text-white" /> Keep invoices and reminders in one record.</p>
            <p className="flex gap-3"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-white" /> Set a password once, then sign in faster next time.</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white/8 p-4 text-sm text-white/80">
          Keep client proof, changes, and payment status tied to a verified account.
        </div>
      </aside>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
