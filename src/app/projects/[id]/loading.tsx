export default function ProjectLoading() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse space-y-6" aria-label="Loading project">
      <div className="h-4 w-24 rounded bg-zinc-200" />
      <div className="flex items-end justify-between gap-4"><div className="space-y-2"><div className="h-8 w-56 rounded bg-zinc-200" /><div className="h-4 w-40 rounded bg-zinc-100" /></div><div className="h-7 w-28 rounded-full bg-zinc-200" /></div>
      <div className="h-48 rounded-2xl bg-zinc-100" />
      <div className="h-40 rounded-2xl bg-zinc-100" />
      <div className="h-64 rounded-2xl bg-zinc-100" />
    </div>
  );
}
