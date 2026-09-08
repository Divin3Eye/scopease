"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Notice, PageHeader } from "@/components/ui";

export default function NewProject() {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    client_name: "",
    client_email: "",
    scope_text: "",
    base_price_usd: "1500",
    revisions_included: "2",
  });

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader
        eyebrow="Step 1 of 4"
        title="New project"
        sub="Add the client, paste the scope, set the price. You'll send the approval link next."
      />
      <Card>
        <form
          className="space-y-4"
          onSubmit={async (e) => {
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
                }),
              });
              const data = await res.json();
              if (!res.ok) {
                setErr(data.error ?? "Failed");
                return;
              }
              router.push(`/projects/${data.id}`);
            } finally {
              setLoading(false);
            }
          }}
        >
          {err && <Notice tone="error">{err}</Notice>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="client_name" className="block text-sm font-medium text-zinc-800">
                Client name
              </label>
              <input
                id="client_name"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
                placeholder="Acme Co"
                required
                value={form.client_name}
                onChange={(e) => setForm({ ...form, client_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="client_email" className="block text-sm font-medium text-zinc-800">
                Client email
              </label>
              <input
                id="client_email"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
                placeholder="sam@acme.co"
                type="email"
                required
                value={form.client_email}
                onChange={(e) => setForm({ ...form, client_email: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="scope_text" className="block text-sm font-medium text-zinc-800">
              Original scope
            </label>
            <textarea
              id="scope_text"
              className="min-h-32 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
              rows={6}
              placeholder={"5-page marketing site\n• Home, About, Pricing, Blog, Contact\n• Copy + launch included"}
              required
              value={form.scope_text}
              onChange={(e) => setForm({ ...form, scope_text: e.target.value })}
            />
            <p className="text-xs text-zinc-500">Plain text, bullets OK. This is what the client approves.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="base_price_usd" className="block text-sm font-medium text-zinc-800">
                Base price ($ USD — USD only)
              </label>
              <input
                id="base_price_usd"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.base_price_usd}
                onChange={(e) => setForm({ ...form, base_price_usd: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="revisions_included" className="block text-sm font-medium text-zinc-800">
                Revisions included
              </label>
              <input
                id="revisions_included"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-iris-pulse focus:outline-none focus:ring-2 focus:ring-iris-pulse/25"
                type="number"
                min="0"
                step="1"
                value={form.revisions_included}
                onChange={(e) => setForm({ ...form, revisions_included: e.target.value })}
              />
              <p className="text-xs text-zinc-500">Default 2. Exceeding it suggests a change order.</p>
            </div>
          </div>
          <Button loading={loading} className="w-full" size="lg">
            {loading ? "Creating…" : "Create project"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
