"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeDollarSign, FileText, Mail, RotateCcw, UserRound } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import UpgradeWall from "@/components/upgrade-wall";

export default function NewProject() {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [wallOpen, setWallOpen] = useState(false);
  const [form, setForm] = useState({
    client_name: "",
    client_email: "",
    scope_text: "",
    base_price_usd: "1500",
    revisions_included: "2",
    approval_expires_in_days: "2",
  });

  useEffect(() => {
    fetch("/api/projects", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.blocked) setWallOpen(true);
      })
      .catch(() => {});
  }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          base_price_usd: Number(form.base_price_usd),
          revisions_included: Number(form.revisions_included),
          approval_expires_in_days: Number(form.approval_expires_in_days),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "upgrade_wall") {
          setWallOpen(true);
          return;
        }
        setErr(data.error ?? "Failed");
        return;
      }
      router.push(`/projects/${data.id}?approval_sent=${data.approval_email_sent ? "1" : "ready"}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <UpgradeWall open={wallOpen} onClose={() => setWallOpen(false)} />
      <Link href="/dashboard" className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#315cff] underline-offset-4 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      <header className="relative overflow-hidden rounded-[32px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-6 shadow-[0_4px_10px_rgba(23,34,29,.05),0_26px_64px_rgba(23,34,29,.11)]">
        <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(49,92,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(49,92,255,.08)_1px,transparent_1px)] [background-size:32px_32px]" aria-hidden />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase text-[#81877f]">New project file</p>
            <h1 className="mt-2 max-w-2xl text-4xl font-semibold leading-tight text-[#17221d]">Start with the commitment.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#4d5650]">
              Add the client, lock the first scope, and Scopease will email the first approval link automatically.
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(23,34,29,.09)] bg-white/70 p-4 text-sm text-[#4d5650]">
            <strong className="block text-[#17221d]">What happens next</strong>
            Scopease sends one approval link to the client as soon as the file is created.
          </div>
        </div>
      </header>

      <form onSubmit={createProject} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-4 rounded-[28px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-5 shadow-[0_1px_2px_rgba(23,34,29,.04),0_12px_26px_rgba(23,34,29,.06)]">
          {err && <Notice tone="error">{err}</Notice>}
          <div>
            <p className="text-xs font-semibold uppercase text-[#81877f]">Client</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field icon={<UserRound className="h-4 w-4" />} label="Client name" htmlFor="client_name">
                <input
                  id="client_name"
                  className={inputClass}
                  placeholder="Acme Co"
                  required
                  value={form.client_name}
                  onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                />
              </Field>
              <Field icon={<Mail className="h-4 w-4" />} label="Client email" htmlFor="client_email">
                <input
                  id="client_email"
                  className={inputClass}
                  placeholder="sam@acme.co"
                  type="email"
                  required
                  value={form.client_email}
                  onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                />
              </Field>
            </div>
          </div>

          <Field icon={<FileText className="h-4 w-4" />} label="Original scope" htmlFor="scope_text">
            <textarea
              id="scope_text"
              className={`${inputClass} min-h-48 resize-y leading-6`}
              rows={8}
              placeholder={"5-page marketing site\n- Home, About, Pricing, Blog, Contact\n- Copy, responsive build, and launch support included"}
              required
              value={form.scope_text}
              onChange={(e) => setForm({ ...form, scope_text: e.target.value })}
            />
            <p className="mt-2 text-xs text-[#4d5650]">Plain text and bullets are perfect. This is the work the client approves.</p>
          </Field>
        </section>

        <aside className="space-y-4">
          <section className="rounded-[28px] border border-[rgba(23,34,29,.09)] bg-[#f4f0e8] p-5">
            <p className="text-xs font-semibold uppercase text-[#81877f]">Commercials</p>
            <div className="mt-3 space-y-3">
              <Field icon={<BadgeDollarSign className="h-4 w-4" />} label="Base price, USD" htmlFor="base_price_usd">
                <input
                  id="base_price_usd"
                  className={inputClass}
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.base_price_usd}
                  onChange={(e) => setForm({ ...form, base_price_usd: e.target.value })}
                />
              </Field>
              <Field icon={<RotateCcw className="h-4 w-4" />} label="Revisions included" htmlFor="revisions_included">
                <input
                  id="revisions_included"
                  className={inputClass}
                  type="number"
                  min="0"
                  step="1"
                  value={form.revisions_included}
                  onChange={(e) => setForm({ ...form, revisions_included: e.target.value })}
                />
              </Field>
              <Field icon={<Mail className="h-4 w-4" />} label="Approval link expires" htmlFor="approval_expires_in_days">
                <select
                  id="approval_expires_in_days"
                  className={inputClass}
                  value={form.approval_expires_in_days}
                  onChange={(e) => setForm({ ...form, approval_expires_in_days: e.target.value })}
                >
                  <option value="1">1 day</option>
                  <option value="2">2 days</option>
                  <option value="7">7 days</option>
                  <option value="14">14 days</option>
                </select>
              </Field>
            </div>
          </section>

          <section className="rounded-[28px] border border-[rgba(23,34,29,.09)] bg-[#101613] p-5 text-white">
            <p className="text-xs font-semibold uppercase text-white/55">Approval-ready</p>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li>Client gets a clear scope and price.</li>
              <li>Extra requests become priced change orders.</li>
              <li>Proof records stay tied to the project.</li>
            </ul>
          </section>

          <Button loading={loading} className="w-full cursor-pointer rounded-2xl bg-[#315cff] hover:bg-[#2447c9]" size="lg">
            {loading ? "Creating..." : "Create project"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
        </aside>
      </form>
    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border border-[rgba(23,34,29,.14)] bg-white/80 px-3 py-2.5 text-sm text-[#17221d] outline-none transition placeholder:text-[#81877f] focus:border-[#315cff] focus:ring-2 focus:ring-[#315cff]/20";

function Field({
  icon,
  label,
  htmlFor,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#17221d]">
        <span className="text-[#315cff]">{icon}</span>
        {label}
      </label>
      {children}
    </div>
  );
}
