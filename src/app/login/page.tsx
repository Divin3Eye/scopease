"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";
import { Button, Card, Input, Notice, PageHeader } from "@/components/ui";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes("paste-")
);

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder"
  );

  if (!configured)
    return (
      <div className="mx-auto max-w-md space-y-4">
        <PageHeader title="Freelancer login" sub="Magic link or Google via Supabase Auth." />
        <Notice tone="warn">
          Supabase not configured — copy <code>.env.example</code> to <code>.env.local</code>, fill
          in your Supabase URL + anon key, then restart the dev server (see SETUP.md).
        </Notice>
      </div>
    );

  return (
    <div className="mx-auto max-w-md space-y-5">
      <PageHeader title="Freelancer login" sub="Magic link (email) or Google — handled by Supabase Auth." />
      <Card>
        {sent ? (
          <Notice tone="success">Check your email for the magic link — it lands in a minute or two.</Notice>
        ) : (
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setLoading(true);
              setError("");
              const { error: err } = await supabase.auth.signInWithOtp({
                email,
                options: { emailRedirectTo: `${location.origin}/dashboard` },
              });
              setLoading(false);
              if (err) {
                setError(err.message);
                return;
              }
              setSent(true);
            }}
          >
            {error && <Notice tone="error">{error}</Notice>}
            <Input
              id="login-email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@studio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button loading={loading} variant="dark" className="w-full" size="lg">
              {loading ? "Sending…" : "Send magic link"}
            </Button>
          </form>
        )}
        <button
          className="mt-3 w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
          onClick={() => supabase.auth.signInWithOAuth({ provider: "google" })}
        >
          Continue with Google
        </button>
      </Card>
      <p className="text-center text-xs text-zinc-500">Clients never log in — they use signed approval links.</p>
    </div>
  );
}
