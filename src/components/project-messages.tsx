"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Notice } from "@/components/ui";
import { SendHorizonal } from "lucide-react";
import { createBrowser } from "@/lib/supabase-browser";

type Message = { id: string; author_role: "freelancer" | "client"; author_name: string; body: string; created_at: string };
export default function ProjectMessages({ projectId, token, initial }: { projectId: string; token?: string; initial: Message[] }) {
  const [messages, setMessages] = useState(initial);
  const [body, setBody] = useState(""); const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
  const messagesUrl = useMemo(() => `/api/projects/${projectId}/messages${token ? `?token=${encodeURIComponent(token)}` : ""}`, [projectId, token]);

  useEffect(() => {
    let alive = true;
    const channel = createBrowser()
      .channel(`project-messages:${projectId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "project_messages", filter: `project_id=eq.${projectId}` },
        (payload) => {
          const incoming = payload.new as Message;
          if (!incoming?.id) return;
          setMessages((current) => current.some((message) => message.id === incoming.id) ? current : [...current, incoming]);
        }
      )
      .subscribe();

    async function refresh() {
      const response = await fetch(messagesUrl, { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (alive && response.ok && Array.isArray(data.messages)) setMessages(data.messages);
    }
    const timer = window.setInterval(refresh, 2500);
    refresh();
    return () => {
      alive = false;
      window.clearInterval(timer);
      void createBrowser().removeChannel(channel);
    };
  }, [messagesUrl, projectId]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const sending = body.trim();
    if (!sending) return;
    const temp: Message = { id: `temp-${Date.now()}`, author_role: token ? "client" : "freelancer", author_name: "You", body: sending, created_at: new Date().toISOString() };
    setMessages((current) => [...current, temp]);
    setBody("");
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch(`/api/projects/${projectId}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: sending, token }) });
      const data = await response.json();
      if (!response.ok) {
        setMessages((current) => current.filter((message) => message.id !== temp.id));
        setStatus(data.error ?? "Unable to send message.");
        setBody(sending);
        return;
      }
      setMessages((current) => current.map((message) => message.id === temp.id ? data.message : message));
    } finally { setBusy(false); }
  }
  return (
    <section className="rounded-[24px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-[#81877f]">Chat</p>
          <h2 className="mt-1 text-xl font-semibold text-[#17221d]">Project conversation</h2>
        </div>
        <span className="rounded-full border border-[rgba(23,34,29,.12)] bg-white/70 px-3 py-1 text-xs font-semibold text-[#4d5650]">{messages.length} message{messages.length === 1 ? "" : "s"}</span>
      </div>
      <div className="mt-4 max-h-96 space-y-3 overflow-y-auto rounded-3xl border border-[rgba(23,34,29,.09)] bg-[#f4f0e8] p-3">
        {messages.length ? messages.map((message) => {
          const isClient = message.author_role === "client";
          return (
            <div key={message.id} className={`flex ${isClient ? "justify-start" : "justify-end"}`}>
              <div className={`max-w-[82%] rounded-[22px] px-4 py-3 text-sm shadow-sm ${isClient ? "rounded-bl-md bg-white text-[#17221d]" : "rounded-br-md bg-[#315cff] text-white"}`}>
                <div className={`mb-1 flex items-center gap-2 text-[11px] font-semibold ${isClient ? "text-[#4d5650]" : "text-white/70"}`}>
                  <span>{message.author_name}</span>
                  <time>{new Date(message.created_at).toLocaleString()}</time>
                </div>
                <p className="whitespace-pre-wrap leading-6">{message.body}</p>
              </div>
            </div>
          );
        }) : (
          <div className="grid min-h-32 place-items-center rounded-2xl border border-dashed border-[rgba(23,34,29,.14)] bg-white/55 px-4 text-center text-sm text-[#4d5650]">
            Start the conversation here. Questions, clarifications, and decisions stay with this project.
          </div>
        )}
      </div>
      <form onSubmit={send} className="mt-3 space-y-2">
        <div className="flex gap-2 rounded-3xl border border-[rgba(23,34,29,.12)] bg-white p-2">
          <textarea required maxLength={5000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Message about this project..." className="min-h-12 flex-1 resize-none rounded-2xl border-0 bg-transparent px-3 py-2 text-sm text-[#17221d] outline-none placeholder:text-[#81877f]" />
          <Button type="submit" loading={busy} className="self-end rounded-2xl px-4">
            {!busy && <SendHorizonal className="h-4 w-4" />}
            Send
          </Button>
        </div>
        {status && <Notice tone="error">{status}</Notice>}
      </form>
    </section>
  );
}
