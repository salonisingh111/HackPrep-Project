"use client";

import * as React from "react";
import Link from "next/link";
import { AlertOctagon, ArrowRightLeft, Calendar, Check, CheckSquare, Clock, Layers, MessageSquare } from "lucide-react";
import type { WorkspaceMember, WorkspaceTask, WorkspaceTaskStatus } from "@/lib/workspace/types";
import { cn } from "@/lib/utils";
import { BOARD_COLUMNS, isTaskOverdue } from "./board-utils";

interface BoardTaskCardProps {
  task: WorkspaceTask;
  index: number;
  assignee: WorkspaceMember | null;
  blueprintId: string | null;
  subtaskDone: number;
  subtaskTotal: number;
  commentCount: number;
  canEdit: boolean;
  isDragging: boolean;
  isSettled: boolean;
  isStaggeredOnMount: boolean;
  onOpen: (el: HTMLElement) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOverCard: (e: React.DragEvent) => void;
  onMoveTo: (status: WorkspaceTaskStatus) => void;
}

export function BoardTaskCard({
  task, index, assignee, blueprintId, subtaskDone, subtaskTotal, commentCount,
  canEdit, isDragging, isSettled, isStaggeredOnMount, onOpen, onDragStart, onDragEnd, onDragOverCard, onMoveTo,
}: BoardTaskCardProps) {
  const [isMoveOpen, setIsMoveOpen] = React.useState(false);
  const overdue = isTaskOverdue(task);
  const staggerDelay = isStaggeredOnMount ? `${Math.min(index, 10) * 40}ms` : undefined;

  return (
    <article
      draggable={canEdit}
      onDragStart={(e) => { e.dataTransfer.setData("text/plain", task.id); e.dataTransfer.effectAllowed = "move"; onDragStart(); }}
      onDragEnd={onDragEnd}
      onDragOver={onDragOverCard}
      style={staggerDelay ? { animationDelay: staggerDelay } : undefined}
      className={cn(
        "hp-board-card rounded-xl border border-border-main bg-bg-card p-3.5 text-xs shadow-xs hover:shadow-md",
        isStaggeredOnMount && "hp-fade-up",
        isDragging && "hp-board-dragging",
        isSettled && "hp-drop-settle",
        task.isBlocked && "border-danger-border/70"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={(e) => onOpen(e.currentTarget)}
          className="flex-1 text-left text-sm font-semibold leading-snug text-text-main hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded"
        >
          {task.status === "done" && (
            <Check className="hp-check-draw mr-1.5 inline h-4 w-4 text-accent-primary" aria-hidden="true" />
          )}
          {task.title}
        </button>

        {canEdit && (
          <div className="relative">
            <button
              type="button"
              aria-label={`Move ${task.title}`}
              aria-expanded={isMoveOpen}
              onClick={() => setIsMoveOpen((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-text-secondary hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {isMoveOpen && (
              <div role="menu" className="absolute right-0 top-9 z-30 w-36 rounded-xl border border-border-main bg-bg-card p-1 shadow-xl">
                {BOARD_COLUMNS.filter((c) => c.status !== task.status).map((c) => (
                  <button
                    key={c.status}
                    role="menuitem"
                    type="button"
                    onClick={() => { setIsMoveOpen(false); onMoveTo(c.status); }}
                    className="flex min-h-[36px] w-full items-center rounded-lg px-2.5 text-left text-xs font-medium text-text-main hover:bg-bg-secondary"
                  >
                    Move to {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {task.isBlocked && (
        <div className="mt-2 rounded-lg border border-danger-border bg-danger-bg px-2.5 py-1.5 text-[11px] text-danger-text">
          <span className="inline-flex items-center gap-1 font-bold"><AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" /> Blocked</span>
          {task.blockedReason && <p className="mt-0.5 leading-snug">{task.blockedReason}</p>}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className={cn("rounded-full border px-2 py-0.5 font-semibold capitalize", task.priority === "high" ? "border-danger-border bg-danger-bg text-danger-text" : task.priority === "medium" ? "border-warning-border bg-warning-bg text-warning-text" : "border-border-main bg-bg-secondary text-text-secondary")}>
          {task.priority}
        </span>
        {task.labels.slice(0, 3).map((lbl) => (
          <span key={lbl} className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-text-secondary">{lbl}</span>
        ))}
        {task.source === "blueprint" && blueprintId && (
          <Link href={`/project-builder/blueprint/${encodeURIComponent(blueprintId)}#section-roadmap`} className="inline-flex items-center gap-1 rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 font-medium text-accent-primary hover:underline">
            <Layers className="h-3 w-3" aria-hidden="true" /> From Blueprint
          </Link>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-main/70 pt-2.5 text-[11px] text-text-secondary">
        <div className="flex flex-wrap items-center gap-2.5">
          {task.dueDate && (
            <span className={cn("inline-flex items-center gap-1 font-medium", overdue && "text-danger-text font-semibold")}>
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {task.dueDate}{overdue ? " · Overdue" : ""}
            </span>
          )}
          {task.estimateHours !== null && (
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden="true" />{task.estimateHours}h</span>
          )}
          {subtaskTotal > 0 && (
            <span className="inline-flex items-center gap-1"><CheckSquare className="h-3 w-3" aria-hidden="true" />{subtaskDone}/{subtaskTotal}</span>
          )}
          {commentCount > 0 && (
            <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" aria-hidden="true" />{commentCount}</span>
          )}
        </div>

        <span title={assignee ? assignee.fullName : "Unassigned"} className="inline-flex h-6 items-center gap-1 rounded-full border border-border-main bg-bg-secondary px-2 text-[10px] font-semibold text-text-main">
          {assignee ? assignee.fullName.split(" ")[0] : "Unassigned"}
        </span>
      </div>
    </article>
  );
}
