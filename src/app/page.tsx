export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Stop losing money to “just one more thing.”</h1>
      <p className="text-zinc-600">
        Scopease locks the original project scope with the client, turns every new request into a
        formal change order with price + timeline impact, and generates clean invoices only from
        approved work.
      </p>
      <div className="flex gap-3">
        <a href="/dashboard" className="rounded bg-black px-4 py-2 text-white">Open dashboard</a>
        <a href="/projects/new" className="rounded border px-4 py-2">Create a project</a>
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-600">
        <li>Create project (USD only) → send approval link</li>
        <li>Client approves → frozen snapshot saved → project goes Active</li>
        <li>New request → change order → approve/decline → re-quote loop</li>
        <li>One-click invoice from approved work only</li>
      </ol>
    </div>
  );
}
