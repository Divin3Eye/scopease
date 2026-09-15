"use client";

import { useState } from "react";
import { Megaphone, Plus, X } from "lucide-react";
import { Button, Notice } from "@/components/ui";

type Announcement = {
  id: string;
  title: string;
  body: string;
  kind: "forever" | "dismissible";
  created_at: string;
};

export default function DashboardAnnouncements({
  initial,
  canCreate,
  showComposer = true,
}: {
  initial: Announcement[];
  canCreate: boolean;
  showComposer?: boolean;
}) {
  const [announcements, setAnnouncements] = useState(initial);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", body: "", kind: "dismissible" as "forever" | "dismissible" });

  async function dismiss(id: string) {
    setAnnouncements((current) => current.filter((item) => item.id !== id));
    await fetch(`/api/notifications/${id}/dismiss`, { method: "POST" });
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setBusy("create");
    setError("");
    try {
      const response = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Unable to publish notification.");
        return;
      }
      setAnnouncements((current) => [data.notification, ...current]);
      setForm({ title: "", body: "", kind: "dismissible" });
      setOpen(false);
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="space-y-3" aria-label="Dashboard announcements">
      {announcements.map((announcement) => (
        <div key={announcement.id} className="flex items-start justify-between gap-3 rounded-[20px] border border-[#cfe2cf] bg-[#f0f7f0] p-4 text-[#17221d] shadow-[0_1px_2px_rgba(23,34,29,.04)]">
          <div className="flex gap-3">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-2xl bg-white text-[#315cff]">
              <Megaphone className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{announcement.title}</h2>
                <span className="rounded-full bg-white/75 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#4d5650]">
                  {announcement.kind === "forever" ? "Notice" : "Dismissible"}
                </span>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#4d5650]">{announcement.body}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => announcement.kind === "dismissible" ? dismiss(announcement.id) : setAnnouncements((current) => current.filter((item) => item.id !== announcement.id))}
            aria-label="Hide notification"
            className="shrink-0 rounded-xl bg-white/75 p-1.5 text-[#4d5650] transition hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}

      {canCreate && showComposer && (
        <div className="rounded-[20px] border border-dashed border-[rgba(23,34,29,.16)] bg-[#fbf8f2] p-4">
          <button type="button" onClick={() => setOpen((value) => !value)} className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#315cff]">
            <Plus className="h-4 w-4" /> {open ? "Close announcement composer" : "Announce something on dashboard"}
          </button>
          {open && (
            <form onSubmit={create} className="mt-3 grid gap-3">
              {error && <Notice tone="error">{error}</Notice>}
              <input required maxLength={160} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Notification title" className="rounded-2xl border border-[rgba(23,34,29,.14)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#315cff] focus:ring-2 focus:ring-[#315cff]/20" />
              <textarea required maxLength={2000} value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} placeholder="What should users know?" className="min-h-24 rounded-2xl border border-[rgba(23,34,29,.14)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#315cff] focus:ring-2 focus:ring-[#315cff]/20" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="text-sm font-semibold text-[#17221d]">
                  Type
                  <select value={form.kind} onChange={(event) => setForm({ ...form, kind: event.target.value as "forever" | "dismissible" })} className="ml-2 rounded-xl border border-[rgba(23,34,29,.14)] bg-white px-3 py-2 text-sm">
                    <option value="dismissible">Dismissible forever after close</option>
                    <option value="forever">Shows again after refresh</option>
                  </select>
                </label>
                <Button loading={busy === "create"} className="rounded-xl bg-[#315cff] hover:bg-[#2447c9]">
                  Publish notification
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
