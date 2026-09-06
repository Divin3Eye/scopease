"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes("paste-")
);

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder"
  );

  if (!configured)
    return (
      <div className="mx-auto max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">Freelancer login</h1>
        <p className="rounded bg-amber-50 p-3 text-sm">
          Supabase not configured — copy <code>.env.example</code> to <code>.env.local</code>,
          fill in your Supabase URL + anon key, then restart the dev server (see SETUP.md).
        </p>
      </div>
    );

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Freelancer login</h1>
      <p className="text-sm text-zinc-600">Magic link (email) or Google — handled by Supabase Auth.</p>
      {sent ? (
        <p className="rounded bg-green-50 p-3 text-sm">Check your email for the magic link.</p>
      ) : (
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            await supabase.auth.signInWithOtp({
              email,
              options: { emailRedirectTo: `${location.origin}/dashboard` },
            });
            setSent(true);
          }}
        >
          <input
            className="w-full rounded border px-3 py-2"
            placeholder="you@studio.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button className="w-full rounded bg-black px-4 py-2 text-white">Send magic link</button>
        </form>
      )}
      <button
        className="w-full rounded border px-4 py-2"
        onClick={() => supabase.auth.signInWithOAuth({ provider: "google" })}
      >
        Continue with Google
      </button>
    </div>
  );
}
