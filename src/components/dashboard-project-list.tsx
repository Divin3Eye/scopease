"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { fmtUSD, STATUSES, type Project, type ProjectStatus } from "@/lib/types";
import { StatusPill } from "@/components/ui";
import NewProjectButton from "@/components/new-project-button";

type Filter = "All" | ProjectStatus | "Trash";

const filters: Filter[] = ["All", ...STATUSES, "Trash"];

const nextAction = (project: Project) => {
  if (project.archived) return "View retained record";
  if (project.status === "Draft") return "Send approval";
  if (project.status === "Awaiting Approval") return "Follow up";
  if (project.status === "Ready to Invoice") return "Create invoice";
  if (project.status === "Active") return "Quote change";
  return "View receipt";
};

export default function DashboardProjectList({ projects, upgradeBlocked = false }: { projects: Project[]; upgradeBlocked?: boolean }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesFilter =
        filter === "All"
          ? !project.archived
          : filter === "Trash"
            ? project.archived
            : !project.archived && project.status === filter;
      const matchesQuery =
        !needle ||
        project.client_name.toLowerCase().includes(needle) ||
        project.client_email.toLowerCase().includes(needle) ||
        project.status.toLowerCase().includes(needle);
      return matchesFilter && matchesQuery;
    });
  }, [filter, projects, query]);

  return (
    <section aria-labelledby="all-projects-heading" className="rounded-[28px] border border-[rgba(23,34,29,.09)] bg-[#f4f0e8] p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-[#81877f]">Project command center</p>
          <h2 id="all-projects-heading" className="mt-1 text-2xl font-semibold text-[#17221d]">All projects</h2>
        </div>
        <NewProjectButton blocked={upgradeBlocked} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#315cff] px-4 text-sm font-semibold text-white transition hover:bg-[#2447c9]">
          New project <ArrowRight className="h-4 w-4" />
        </NewProjectButton>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(240px,1fr)_auto] lg:items-center">
        <label className="relative block">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81877f]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search client, email, or status"
            className="h-11 w-full rounded-2xl border border-[rgba(23,34,29,.12)] bg-[#fbf8f2] pl-9 pr-3 text-sm text-[#17221d] outline-none transition placeholder:text-[#81877f] focus:border-[#315cff] focus:ring-2 focus:ring-[#315cff]/20"
          />
        </label>
        <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1 lg:max-w-[620px]" aria-label="Project filters">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`h-10 shrink-0 cursor-pointer rounded-2xl border px-3 text-sm font-semibold transition ${
                filter === item
                  ? "border-[#315cff] bg-[#315cff] text-white"
                  : "border-[rgba(23,34,29,.12)] bg-[#fbf8f2] text-[#4d5650] hover:border-[#17221d]/30"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-[22px] border border-[rgba(23,34,29,.09)] bg-[#fbf8f2]">
        <div className="hidden grid-cols-[minmax(180px,1.3fr)_130px_120px_120px_130px] gap-3 border-b border-[rgba(23,34,29,.09)] px-4 py-3 text-xs font-semibold uppercase text-[#81877f] md:grid">
          <span>Client</span>
          <span>Status</span>
          <span>Value</span>
          <span>Revisions</span>
          <span>Next action</span>
        </div>
        {visible.length ? (
          <div className="divide-y divide-[rgba(23,34,29,.09)]">
            {visible.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="grid gap-3 px-4 py-4 transition hover:bg-white/70 md:grid-cols-[minmax(180px,1.3fr)_130px_120px_120px_130px] md:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#17221d]">{project.client_name}</p>
                  <p className="mt-0.5 truncate text-xs text-[#4d5650]">{project.client_email}</p>
                </div>
                <div><StatusPill status={project.archived ? "Archived" : project.status} /></div>
                <p className="text-sm font-semibold text-[#17221d]">{fmtUSD(project.base_price_usd)}</p>
                <p className="text-sm text-[#4d5650]">{project.revisions_used}/{project.revisions_included}</p>
                <p className="inline-flex items-center gap-1 text-sm font-semibold text-[#315cff]">
                  {nextAction(project)} <ArrowRight className="h-3.5 w-3.5" />
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-4 py-10 text-center text-sm text-[#4d5650]">
            No projects match that view.
          </div>
        )}
      </div>
    </section>
  );
}
