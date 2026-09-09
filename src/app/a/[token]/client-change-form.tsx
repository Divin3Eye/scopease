"use client";

import { useState } from "react";
import { Button, Notice } from "@/components/ui";

export default function ClientChangeForm({ projectId, token }: { projectId: string; token: string }) {
  const [title, setTitle] = useState(""); const [description, setDescription] = useState("");
  const [message, setMessage] = useState(""); const [sending, setSending] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setSending(true); setMessage("");
    try {
      const response = await fetch(`/api/client/projects/${projectId}/changes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, title, description }) });
      const body = await response.json(); setMessage(body.message ?? body.error ?? "Unable to send request.");
      if (response.ok) { setTitle(""); setDescription(""); }
    } finally { setSending(false); }
  }
  return <form onSubmit={submit} className="space-y-2 rounded-xl border border-zinc-200 p-4">
    <p className="font-medium text-zinc-900">Need to change something?</p>
    <p className="text-sm text-zinc-600">Describe it here. Your freelancer will send a separate price and timing approval.</p>
    <input required maxLength={300} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to change?" className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm" />
    <textarea maxLength={10000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Helpful details (optional)" className="min-h-20 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm" />
    <Button type="submit" loading={sending}>Send request</Button>
    {message && <Notice tone={message.startsWith("Request sent") ? "success" : "error"}>{message}</Notice>}
  </form>;
}
