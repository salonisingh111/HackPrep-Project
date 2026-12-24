"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight, Layers, Plus, Search } from "lucide-react";
import type { WorkspaceProjectStatus, WorkspaceProjectSummary, WorkspaceSetupHealth } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WorkspaceProjectCard } from "../WorkspaceProjectCard";

interface WorkspaceProjectsViewProps {
  projects: WorkspaceProjectSummary[];
  isAdmin: boolean;
  setupHealth: WorkspaceSetupHealth;
  onCheckAgain: () => void;
  onOpenImport: () => void;
  onOpenManual: () => void;
}

type SortKey = "deadline" | "updated" | "name";

export function WorkspaceProjectsView({
  projects, isAdmin, setupHealth, onCheckAgain, onOpenImport, onOpenManual,
}: WorkspaceProjectsViewProps) {
  const [statusFilter, setStatusFilter] = React.useState<WorkspaceProjectStatus>("active");
  const [query, setQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<SortKey>("updated");

  const attentionProjects = React.useMemo(
    () => projects.filter((p) => p.status === "active" && (p.counts.blocked > 0 || p.overdueCount > 0)),
    [projects]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = projects.filter(
      (p) =>
        p.status === statusFilter &&
        (!q || p.name.toLowerCase().includes(q) || (p.hackathonName ?? "").toLowerCase().includes(q))
    );
    return [...rows].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "deadline") {
        const da = a.submissionDeadline ? new Date(a.submissionDeadline).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.submissionDeadline ? new Date(b.submissionDeadline).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [projects, statusFilter, query, sortBy]);

  return (
    <div className="space-y-6">
      {attentionProjects.length > 0 && (
        <section style={{ animationDelay: "60ms" }} className="hp-hub-enter flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Needs attention across projects:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {attentionProjects.map((p) => (
              <Link key={p.id} href={`/workspace/${encodeURIComponent(p.id)}/board`} className="rounded-lg border border-warning-border bg-bg-card px-2.5 py-1 font-medium text-text-main hover:border-accent-primary/50">
                {p.name} ({p.counts.blocked} blocked · {p.overdueCount} overdue)
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter projects by status" className="inline-flex rounded-xl border border-border-main bg-bg-secondary p-1">
          {(["active", "submitted", "archived"] as const).map((tab) => {
            const count = projects.filter((p) => p.status === tab).length;
            return (
              <button key={tab} type="button" role="tab" aria-selected={statusFilter === tab} onClick={() => setStatusFilter(tab)} className={cn("min-h-[38px] rounded-lg px-3 text-xs font-medium capitalize transition-colors", statusFilter === tab ? "bg-bg-card text-accent-primary shadow-xs" : "text-text-secondary hover:text-text-main")}>
                {tab} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" aria-hidden="true" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects..." aria-label="Search projects" className="pl-8" />
          </div>
          <select aria-label="Sort projects" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)} className="min-h-[42px] rounded-lg border border-border-main bg-input-bg px-3 text-xs text-text-main">
            <option value="updated">Sort: Recently updated</option>
            <option value="deadline">Sort: Deadline soonest</option>
            <option value="name">Sort: Name (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project, idx) => <WorkspaceProjectCard key={project.id} project={project} index={idx} />)}
        <article style={{ animationDelay: `${Math.min(filtered.length, 6) * 60}ms` }} className="hp-hub-enter flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border-main bg-bg-card/50 p-6 text-center">
          <p className="text-sm font-bold text-text-main">New project</p>
          <p className="text-xs text-text-secondary">Import an approved Technical Blueprint or start a blank workspace.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" size="sm" onClick={onOpenImport} className="active:scale-[0.97]"><Layers className="h-3.5 w-3.5" aria-hidden="true" /> Import Blueprint</Button>
            <Button type="button" size="sm" variant="secondary" onClick={onOpenManual} className="active:scale-[0.97]"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Create Manually</Button>
          </div>
        </article>
      </div>

      {isAdmin && (
        <details className="group rounded-xl border border-border-main bg-bg-card px-4 py-3 text-xs text-text-secondary">
          <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-2 font-medium text-text-secondary hover:text-text-main">
            <span className="inline-flex items-center gap-1.5"><ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" aria-hidden="true" /> Setup status (visible to admins only)</span>
            <button type="button" onClick={(e) => { e.preventDefault(); onCheckAgain(); }} className="text-[11px] font-semibold text-accent-primary hover:underline">Check again</button>
          </summary>
          <p className="mt-2 border-t border-border-main pt-2 text-[11px]">
            Tables: {setupHealth.tables.filter((t) => t.exists).length}/{setupHealth.tables.length} · Functions: {setupHealth.functions.filter((f) => f.exists).length}/{setupHealth.functions.length}
          </p>
        </details>
      )}
    </div>
  );
}
