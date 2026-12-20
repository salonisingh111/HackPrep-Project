"use client";

import { Columns3, List, Plus, Search, X } from "lucide-react";
import type { WorkspaceMember, WorkspaceTaskPriority } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type BoardFilters, DEFAULT_BOARD_FILTERS, hasActiveFilters } from "./board-utils";

interface BoardToolbarProps {
  filters: BoardFilters;
  members: WorkspaceMember[];
  availableLabels: string[];
  canEdit: boolean;
  onChange: (next: BoardFilters) => void;
  onOpenNewTask: () => void;
}

export function BoardToolbar({
  filters, members, availableLabels, canEdit, onChange, onOpenNewTask,
}: BoardToolbarProps) {
  const active = hasActiveFilters(filters);

  return (
    <div className="space-y-3 rounded-2xl border border-border-main bg-bg-card p-4 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[200px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input value={filters.search} onChange={(e) => onChange({ ...filters, search: e.target.value })} placeholder="Search tasks..." aria-label="Search tasks" className="pl-9" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border-main bg-bg-secondary p-1" role="group" aria-label="Task view mode">
            {[
              { id: "board" as const, label: "Board", Icon: Columns3 },
              { id: "list" as const, label: "List", Icon: List },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filters.view === id}
                onClick={() => onChange({ ...filters, view: id })}
                className={cn(
                  "inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors",
                  filters.view === id ? "bg-bg-card text-accent-primary shadow-xs" : "text-text-secondary hover:text-text-main"
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>

          {canEdit ? (
            <Button type="button" size="sm" onClick={onOpenNewTask}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New task
            </Button>
          ) : (
            <span className="rounded-full border border-border-main bg-bg-secondary px-3 py-1.5 text-xs font-medium text-text-secondary">
              Read-only viewer
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <select aria-label="Filter by assignee" value={filters.assigneeId} onChange={(e) => onChange({ ...filters, assigneeId: e.target.value })} className="min-h-[38px] rounded-lg border border-border-main bg-input-bg px-2.5 text-text-main">
          <option value="all">All assignees</option>
          <option value="unassigned">Unassigned</option>
          {members.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
        </select>

        <select aria-label="Filter by priority" value={filters.priority} onChange={(e) => onChange({ ...filters, priority: e.target.value as "all" | WorkspaceTaskPriority })} className="min-h-[38px] rounded-lg border border-border-main bg-input-bg px-2.5 text-text-main">
          <option value="all">All priorities</option>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>

        {availableLabels.length > 0 && (
          <select aria-label="Filter by label" value={filters.label} onChange={(e) => onChange({ ...filters, label: e.target.value })} className="min-h-[38px] rounded-lg border border-border-main bg-input-bg px-2.5 text-text-main">
            <option value="all">All labels</option>
            {availableLabels.map((lbl) => <option key={lbl} value={lbl}>{lbl}</option>)}
          </select>
        )}

        <button type="button" aria-pressed={filters.blockedOnly} onClick={() => onChange({ ...filters, blockedOnly: !filters.blockedOnly })} className={cn("min-h-[38px] rounded-lg border px-3 font-medium transition-colors", filters.blockedOnly ? "border-danger-border bg-danger-bg text-danger-text" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
          Blocked only
        </button>

        <button type="button" aria-pressed={filters.dueThisWeek} onClick={() => onChange({ ...filters, dueThisWeek: !filters.dueThisWeek })} className={cn("min-h-[38px] rounded-lg border px-3 font-medium transition-colors", filters.dueThisWeek ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
          Due this week
        </button>

        <button type="button" aria-pressed={filters.overdueOnly} onClick={() => onChange({ ...filters, overdueOnly: !filters.overdueOnly })} className={cn("min-h-[38px] rounded-lg border px-3 font-medium transition-colors", filters.overdueOnly ? "border-danger-border bg-danger-bg text-danger-text" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
          Overdue
        </button>

        <button type="button" aria-pressed={filters.missingEstimateOnly} onClick={() => onChange({ ...filters, missingEstimateOnly: !filters.missingEstimateOnly })} className={cn("min-h-[38px] rounded-lg border px-3 font-medium transition-colors", filters.missingEstimateOnly ? "border-warning-border bg-warning-bg text-warning-text" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
          No estimate
        </button>

        {filters.phase !== "all" && (
          <button type="button" onClick={() => onChange({ ...filters, phase: "all" })} className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-accent-primary bg-accent-soft px-3 font-medium text-accent-primary">
            Phase: {filters.phase} <X className="h-3 w-3" aria-hidden="true" />
          </button>
        )}

        {active && (
          <button type="button" onClick={() => onChange({ ...DEFAULT_BOARD_FILTERS, view: filters.view })} className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 font-medium text-text-secondary hover:text-text-main">
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
