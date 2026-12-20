"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { WifiOff } from "lucide-react";
import type {
  WorkspaceActivityEvent,
  WorkspaceMember,
  WorkspaceTask,
  WorkspaceTaskComment,
  WorkspaceTaskPriority,
  WorkspaceTaskStatus,
  WorkspaceTaskSubtask,
} from "@/lib/workspace/types";
import { cn } from "@/lib/utils";
import {
  BOARD_COLUMNS,
  type BoardFilters,
  computeFractionalPosition,
  DEFAULT_BOARD_FILTERS,
  filterWorkspaceTasks,
  hasActiveFilters,
  parseBoardFilters,
  serializeBoardFilters,
  sortTasksByPosition,
} from "./board/board-utils";
import { BoardColumn } from "./board/BoardColumn";
import { BoardListView } from "./board/BoardListView";
import { BoardToolbar } from "./board/BoardToolbar";
import { NewTaskModal } from "./board/NewTaskModal";
import { TaskDetailsDrawer } from "./board/TaskDetailsDrawer";

interface WorkspaceBoardTabProps {
  tasks: WorkspaceTask[];
  subtasks: WorkspaceTaskSubtask[];
  comments: WorkspaceTaskComment[];
  activities: WorkspaceActivityEvent[];
  members: WorkspaceMember[];
  blueprintId: string | null;
  canEdit: boolean;
  isOffline: boolean;
  onCreateTask: (input: { title: string; description?: string; status?: WorkspaceTaskStatus; priority?: WorkspaceTaskPriority; assigneeId?: string | null; dueDate?: string | null; estimateHours?: number | null; labels?: string[] }) => Promise<void>;
  onUpdateTask: (id: string, patch: Partial<WorkspaceTask>) => Promise<boolean>;
  onDeleteTask: (id: string) => Promise<void>;
  onAddSubtask: (taskId: string, title: string, position: number) => Promise<void>;
  onToggleSubtask: (id: string, done: boolean) => Promise<void>;
  onReorderSubtask: (id: string, position: number) => Promise<void>;
  onDeleteSubtask: (id: string) => Promise<void>;
  onAddComment: (taskId: string, taskTitle: string, body: string) => Promise<void>;
}

export function WorkspaceBoardTab(props: WorkspaceBoardTabProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const triggerRef = React.useRef<HTMLElement | null>(null);

  const filters = React.useMemo(() => parseBoardFilters(searchParams), [searchParams]);
  const selectedTaskId = searchParams.get("task");
  const selectedTask = props.tasks.find((t) => t.id === selectedTaskId) ?? null;

  const [isNewOpen, setIsNewOpen] = React.useState(false);
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [dropSlot, setDropSlot] = React.useState<{ status: WorkspaceTaskStatus; idx: number } | null>(null);
  const [settledId, setSettledId] = React.useState<string | null>(null);
  const [isStagger, setIsStagger] = React.useState(true);
  const [isTabHidden, setIsTabHidden] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setIsStagger(false), 600);
    const onVis = () => setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => { clearTimeout(t); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  const updateUrl = React.useCallback((nextQs: string) => {
    router.replace(nextQs ? `${pathname}?${nextQs}` : pathname, { scroll: false });
  }, [pathname, router]);

  const setFilters = (next: BoardFilters) => updateUrl(serializeBoardFilters(next, searchParams));

  const openTask = (taskId: string, triggerEl: HTMLElement) => {
    triggerRef.current = triggerEl;
    const p = new URLSearchParams(searchParams.toString());
    p.set("task", taskId);
    updateUrl(p.toString());
  };

  const closeTask = () => {
    const p = new URLSearchParams(searchParams.toString());
    p.delete("task");
    updateUrl(p.toString());
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const availableLabels = React.useMemo(() => Array.from(new Set(props.tasks.flatMap((t) => t.labels))).sort(), [props.tasks]);
  const filteredTasks = React.useMemo(() => filterWorkspaceTasks(props.tasks, filters), [props.tasks, filters]);

  const moveAndReorder = async (task: WorkspaceTask, targetStatus: WorkspaceTaskStatus, targetIndex: number) => {
    const colTasks = props.tasks.filter((t) => t.status === targetStatus);
    const nextPos = computeFractionalPosition(colTasks, targetIndex, task.id);
    setSettledId(task.id);
    setTimeout(() => setSettledId((cur) => (cur === task.id ? null : cur)), 260);
    await props.onUpdateTask(task.id, { status: targetStatus, position: nextPos });
  };

  const handleDrop = (targetStatus: WorkspaceTaskStatus, idx: number, draggedIdFromTransfer?: string) => {
    const id = draggedIdFromTransfer || draggingId;
    setDraggingId(null);
    setDropSlot(null);
    if (!id) return;
    const task = props.tasks.find((t) => t.id === id);
    if (task) void moveAndReorder(task, targetStatus, idx);
  };

  const noFilterMatches = props.tasks.length > 0 && filteredTasks.length === 0 && hasActiveFilters(filters);

  return (
    <div className={cn("space-y-4", isTabHidden && "hp-tab-hidden")}>
      {props.isOffline && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-warning-border bg-warning-bg px-4 py-2.5 text-xs font-semibold text-warning-text">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          You are offline. Changes cannot be saved until your connection returns.
        </div>
      )}

      <BoardToolbar filters={filters} members={props.members} availableLabels={availableLabels} canEdit={props.canEdit} onChange={setFilters} onOpenNewTask={() => setIsNewOpen(true)} />

      {noFilterMatches ? (
        <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center text-xs text-text-secondary">
          <p className="font-semibold text-text-main">No tasks match your current filters.</p>
          <button type="button" onClick={() => setFilters({ ...DEFAULT_BOARD_FILTERS, view: filters.view })} className="mt-2 font-semibold text-accent-primary hover:underline">
            Clear all filters
          </button>
        </div>
      ) : filters.view === "list" ? (
        <BoardListView tasks={filteredTasks} members={props.members} subtasks={props.subtasks} comments={props.comments} blueprintId={props.blueprintId} canEdit={props.canEdit} onOpenTask={openTask} onStatusChange={(t, st) => void moveAndReorder(t, st, props.tasks.filter((x) => x.status === st).length)} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {BOARD_COLUMNS.map((col) => {
            const colTasks = sortTasksByPosition(filteredTasks.filter((t) => t.status === col.status));
            return (
              <BoardColumn
                key={col.status} status={col.status} label={col.label} tasks={colTasks} members={props.members}
                subtasks={props.subtasks} comments={props.comments} blueprintId={props.blueprintId} canEdit={props.canEdit}
                draggingId={draggingId} settledId={settledId} dropIndex={dropSlot?.status === col.status ? dropSlot.idx : null} isStaggeredOnMount={isStagger}
                onOpenTask={openTask} onDragStart={setDraggingId} onDragEnd={() => { setDraggingId(null); setDropSlot(null); }}
                onDragOverSlot={(idx) => setDropSlot({ status: col.status, idx })} onDropAt={handleDrop}
                onMoveTo={(task, targetStatus) => void moveAndReorder(task, targetStatus, props.tasks.filter((x) => x.status === targetStatus).length)}
                onInlineCreate={async (st, title) => { await props.onCreateTask({ status: st, title }); }}
              />
            );
          })}
        </div>
      )}

      <NewTaskModal isOpen={isNewOpen} members={props.members} onClose={() => setIsNewOpen(false)} onCreate={props.onCreateTask} />
      <TaskDetailsDrawer
        task={selectedTask} members={props.members} subtasks={props.subtasks} comments={props.comments} activities={props.activities}
        blueprintId={props.blueprintId} canEdit={props.canEdit} onClose={closeTask} onSaveTask={props.onUpdateTask} onDeleteTask={props.onDeleteTask}
        onAddSubtask={props.onAddSubtask} onToggleSubtask={props.onToggleSubtask} onReorderSubtask={props.onReorderSubtask}
        onDeleteSubtask={props.onDeleteSubtask} onAddComment={props.onAddComment}
      />
    </div>
  );
}
