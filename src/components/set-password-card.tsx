"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button, Input, Notice } from "@/components/ui";
import { createBrowser } from "@/lib/supabase-browser";

export default function SetPasswordCard() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (password.length < 6) {
      setStatus({ tone: "error", message: "Use at least 6 characters." });
      return;
    }
    if (password !== confirm) {
      setStatus({ tone: "error", message: "Both password fields need to match." });
      return;
    }
    setBusy(true);
    const { error } = await createBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) setStatus({ tone: "error", message: error.message });
    else {
      setPassword("");
      setConfirm("");
      setStatus({ tone: "success", message: "Password saved. Next time, use password login instead of waiting for a magic link." });
    }
  }

  return (
    <section className="rounded-[24px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-5 shadow-[0_1px_2px_rgba(23,34,29,.04),0_12px_26px_rgba(23,34,29,.06)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-[#81877f]">Account access</p>
          <h2 className="mt-1 text-xl font-semibold text-[#17221d]">Set a password</h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-[#4d5650]">
            If you joined with a magic link, add a password once so future dashboard logins are faster.
          </p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e4e9ff] text-[#2447c9]">
          <KeyRound className="h-4 w-4" />
        </span>
      </div>
      <form onSubmit={savePassword} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <Input id="new-account-password" label="New password" type="password" autoComplete="new-password" placeholder="Min. 6 characters" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required />
        <Input id="confirm-account-password" label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat password" value={confirm} onChange={(event) => setConfirm(event.target.value)} minLength={6} required />
        <Button variant="secondary" size="lg" className="cursor-pointer md:min-w-36" loading={busy}>
          Save password
        </Button>
      </form>
      {status && <Notice tone={status.tone} className="mt-3">{status.message}</Notice>}
    </section>
  );
}
