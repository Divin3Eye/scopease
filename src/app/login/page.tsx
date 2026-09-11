"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck2,
  KeyRound,
  Link2,
  Loader2,
  MailCheck,
  Receipt,
} from "lucide-react";
import { Button, Input, Notice } from "@/components/ui";
import { createBrowser, createLinkClient } from "@/lib/supabase-browser";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes("paste-")
);

type Mode = "magic" | "password" | "signup";

const MODES: { id: Mode; label: string }[] = [
  { id: "magic", label: "Magic link" },
  { id: "password", label: "Password" },
  { id: "signup", label: "Create account" },
];

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  // Placeholder client when env is missing so hooks run unconditionally;
  // the page renders the "not configured" notice instead of the form.
  const supabase = useMemo(
    () =>
      configured
        ? createBrowser()
        : createBrowserClient("https://placeholder.supabase.co", "placeholder"),
    []
  );

  const [mode, setMode] = useState<Mode>("magic");
  const nextPath = params.get("next") ?? "/dashboard";
  const isApprovalFlow = params.get("context") === "approval" || nextPath.startsWith("/a/");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<"none" | "magic" | "password" | "google">("none");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(params.get("error") ?? "");

  // Already signed in? Skip the form entirely.
  useEffect(() => {
    if (!configured) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace(nextPath);
    });
  }, [nextPath, router, supabase]);

  const rawError = params.get("error") ?? "";
  const friendlyError = (() => {
    if (!rawError && !error) return "";
    const msg = error || rawError;
    if (/expired|already been used|invalid.*code|code verifier|no_code/i.test(msg))
      return "That login link is expired, already used, or was opened in a different browser. Request a fresh link below and open it on this device.";
    if (msg === "not_configured")
      return "Login isn't finished on the server yet — the app owner needs to set the Supabase keys (see SETUP.md).";
    return msg;
  })();

  if (!configured)
    return (
      <div className="mx-auto max-w-md space-y-4">
        <h1 className="font-display text-[26px] leading-[1.13] text-obsidian-ink">Freelancer login</h1>
        <Notice tone="warn">
          Supabase is not configured — copy <code>.env.example</code> to{" "}
          <code>.env.local</code>, fill in <code>NEXT_PUBLIC_SUPABASE_URL</code> +{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then restart the dev server (see
          SETUP.md).
        </Notice>
      </div>
    );

  const callbackUrl = () => `${location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading("magic");
    setError("");
    // Link-issuing client (implicit flow) so the email carries a token link
    // redeemable on any device — not a PKCE code locked to this browser.
    const { error: err } = await createLinkClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callbackUrl() },
    });
    setLoading("none");
    if (err) setError(err.message);
    else setSent(true);
  }

  async function signInPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading("password");
    setError("");
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading("none");
    if (err) setError(err.message);
    else router.push(nextPath);
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading("password");
    setError("");
    const { data, error: err } = await createLinkClient().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: callbackUrl() },
    });
    setLoading("none");
    if (err) {
      setError(err.message);
      return;
    }
    // Email confirmation ON → no session yet, user must click the link.
    if (!data.session) setSent(true);
    else {
      // Confirmation OFF → Supabase returned a session on the link client
      // (which doesn't persist); move it onto the cookie-backed client.
      await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });
      router.push(nextPath);
    }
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
    <div className="mx-auto grid w-full max-w-4xl gap-0 overflow-hidden rounded-lg border border-obsidian-ink/10 bg-canvas md:grid-cols-[1.1fr_0.9fr]">
      {/* Form side */}
      <div className="p-6 md:p-8">
        <p className="flex items-center gap-2 text-base font-bold tracking-tight text-obsidian-ink">
          <span aria-hidden className="h-2 w-2 rounded-full bg-obsidian-ink" />
          scopease
        </p>
        <h1 className="font-display mt-3 text-[26px] leading-[1.13] text-obsidian-ink">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-fog">
          {isApprovalFlow ? "Use the invited email so you can review and approve the proposal." : "Log in to lock scopes, approve change orders, and invoice."}
        </p>

        {/* Mode tabs */}
        <div
          role="tablist"
          aria-label="Login method"
          className="mt-5 grid grid-cols-3 gap-1 rounded-full bg-black/5 p-1 text-sm"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => {
                setMode(m.id);
                setError("");
                setSent(false);
              }}
              className={`rounded-full px-2 py-2 font-medium transition ${
                mode === m.id
                  ? "bg-canvas text-obsidian-ink"
                  : "text-fog hover:text-obsidian-ink"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {friendlyError && <Notice tone="error" className="mt-4">{friendlyError}</Notice>}

        {sent ? (
          <div className="mt-4 space-y-3">
            <Notice tone="success">
              <span className="flex items-start gap-2">
                <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Check <strong>{email}</strong> for the login link — it arrives in a
                  minute or two. Click it on any device to finish signing in.
                </span>
              </span>
            </Notice>
            <button
              onClick={() => setSent(false)}
              className="text-sm font-medium text-fog underline-offset-4 hover:text-iris-pulse hover:underline"
            >
              Use a different email
            </button>
          </div>
        ) : mode === "magic" ? (
          <form onSubmit={sendMagicLink} className="mt-4 space-y-3">
            <Input
              id="login-email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder={isApprovalFlow ? "invited@email.com" : "you@studio.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button
              variant="dark"
              size="lg"
              className="w-full"
              loading={loading === "magic"}
            >
              {loading === "magic" ? "Sending…" : "Send magic link"}
              {loading !== "magic" && <ArrowRight className="h-4 w-4" />}
            </Button>
            <p className="text-xs text-fog">
              {isApprovalFlow ? "No password needed — we email a secure sign-in link, then bring you back to the proposal." : "No password needed — we email you a one-click sign-in link."}
            </p>
          </form>
        ) : (
          <form
            onSubmit={mode === "password" ? signInPassword : signUp}
            className="mt-4 space-y-3"
          >
            <Input
              id="login-email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder={isApprovalFlow ? "invited@email.com" : "you@studio.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              id="login-password"
              label="Password"
              type="password"
              autoComplete={mode === "password" ? "current-password" : "new-password"}
              placeholder={mode === "password" ? "Your password" : "Min. 6 characters"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
            <Button
              variant="dark"
              size="lg"
              className="w-full"
              loading={loading === "password"}
            >
              {loading === "password" ? (
                "Please wait…"
              ) : mode === "password" ? (
                <>
                  <KeyRound className="h-4 w-4" /> Log in
                </>
              ) : (
                <>
                  Create account <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        )}

        {!sent && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs text-fog">
              <span className="h-px flex-1 bg-ash" /> or{" "}
              <span className="h-px flex-1 bg-ash" />
            </div>
            <Button
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={signInGoogle}
              loading={loading === "google"}
            >
              {loading === "google" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg aria-hidden className="h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.9-.1-1.5-.3-2.3H12v4.5h6.5c0 1.1-.7 2.7-2.1 3.8l-.1.1 3 2.4 3.1 2.4c2-1.9 3.1-4.6 3.1-7.9z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.8-2.9c-1 .7-2.4 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5l-3.9 3.1-.1.1C3.2 21.5 7.3 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-.1-.1-3.8-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.5l3.9-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.2 2.5 1.3 6.5l3.9 3.2c1-2.9 3.7-5 6.8-5z"
                  />
                </svg>
              )}
              Continue with Google
            </Button>
            <p className="mt-4 text-center text-xs text-fog">
              {isApprovalFlow ? "You will return to the proposal after sign-in." : "Freelancers manage work here; clients use secure approval links."}
            </p>
          </>
        )}
      </div>

      {/* Pitch side */}
      <aside className="hidden flex-col justify-between gap-6 bg-carbon p-8 text-white md:flex">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-fog">
            {isApprovalFlow ? "Client approval steps" : "Why freelancers log in"}
          </p>
          <ul className="mt-4 space-y-4 text-sm">
            <li className="flex gap-3">
              <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-white" strokeWidth={1.5} />
              <span className="text-fog">
                <strong className="font-medium text-white">{isApprovalFlow ? "Use the invited email" : "Lock scope"}</strong>{" "}
                {isApprovalFlow ? "so the approval record is tied to the right client." : "with one-click client approval links."}
              </span>
            </li>
            <li className="flex gap-3">
              <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-white" strokeWidth={1.5} />
              <span className="text-fog">
                <strong className="font-medium text-white">{isApprovalFlow ? "Review the proposal" : "Price every extra"}</strong>{" "}
                {isApprovalFlow ? "and approve only when the scope, price, and revisions are clear." : "as a change order with price and timeline impact."}
              </span>
            </li>
            <li className="flex gap-3">
              <Receipt className="mt-0.5 h-4 w-4 shrink-0 text-white" strokeWidth={1.5} />
              <span className="text-fog">
                <strong className="font-medium text-white">{isApprovalFlow ? "Keep a clear record" : "Invoice approved work only"}</strong>{" "}
                {isApprovalFlow ? "for both sides before work moves forward." : "with auto-numbered, tax-aware invoices."}
              </span>
            </li>
          </ul>
        </div>
        <figure className="rounded-lg bg-graphite p-4 text-sm">
          <blockquote className="text-white">
            “Finally charged for round 6 instead of eating it.”
          </blockquote>
          <figcaption className="mt-2 flex items-center gap-2 text-xs text-fog">
            <BadgeCheck className="h-4 w-4 text-white" /> Freelancer, first paid
            invoice via Scopease
          </figcaption>
        </figure>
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
