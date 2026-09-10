"use client";

import { useState } from "react";
import { Button, Notice } from "@/components/ui";

type Message = { id: string; author_role: "freelancer" | "client"; author_name: string; body: string; created_at: string };
export default function ProjectMessages({ projectId, token, initial }: { projectId: string; token?: string; initial: Message[] }) {
  const [messages, setMessages] = useState(initial);
  const [body, setBody] = useState(""); const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
  async function send(event: React.FormEvent) { event.preventDefault(); setBusy(true); setStatus(""); try { const response = await fetch(`/api/projects/${projectId}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body, token }) }); const data = await response.json(); if (!response.ok) { setStatus(data.error ?? "Unable to send message."); return; } setMessages((current) => [...current, data.message]); setBody(""); } finally { setBusy(false); } }
  return <section className="rounded-lg border border-zinc-200 bg-white p-5"><h2 className="font-semibold text-zinc-950">Project conversation</h2><p className="mt-1 text-sm text-zinc-500">Keep questions, decisions, and handoffs with the project.</p><div className="mt-4 space-y-3">{messages.length ? messages.map((message) => <div key={message.id} className={`rounded-xl p-3 text-sm ${message.author_role === "client" ? "bg-blue-50" : "bg-zinc-50"}`}><div className="flex items-center justify-between gap-3 text-xs text-zinc-500"><span className="font-medium text-zinc-700">{message.author_name} · {message.author_role}</span><time>{new Date(message.created_at).toLocaleString()}</time></div><p className="mt-1 whitespace-pre-wrap text-zinc-800">{message.body}</p></div>) : <p className="rounded-xl border border-dashed border-zinc-200 p-3 text-sm text-zinc-500">No messages yet.</p>}</div><form onSubmit={send} className="mt-4 space-y-2"><textarea required maxLength={5000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a message about this project..." className="min-h-20 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm" />{status && <Notice tone="error">{status}</Notice>}<Button type="submit" loading={busy}>Send message</Button></form></section>;
}
