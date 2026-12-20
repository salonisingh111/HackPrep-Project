"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, CheckSquare, MessageSquare, Plus, Send, Trash2 } from "lucide-react";
import type { WorkspaceActivityEvent, WorkspaceMember, WorkspaceTaskComment, WorkspaceTaskSubtask } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TaskSubtasksCommentsProps {
  taskId: string;
  taskTitle: string;
  subtasks: WorkspaceTaskSubtask[];
  comments: WorkspaceTaskComment[];
  activities: WorkspaceActivityEvent[];
  members: WorkspaceMember[];
  canEdit: boolean;
  onAddSubtask: (taskId: string, title: string, position: number) => Promise<void>;
  onToggleSubtask: (id: string, done: boolean) => Promise<void>;
  onReorderSubtask: (id: string, position: number) => Promise<void>;
  onDeleteSubtask: (id: string) => Promise<void>;
  onAddComment: (taskId: string, taskTitle: string, body: string) => Promise<void>;
}

export function TaskSubtasksComments({
  taskId, taskTitle, subtasks, comments, activities, members, canEdit,
  onAddSubtask, onToggleSubtask, onReorderSubtask, onDeleteSubtask, onAddComment,
}: TaskSubtasksCommentsProps) {
  const [subTitle, setSubTitle] = React.useState("");
  const [commentBody, setCommentBody] = React.useState("");

  const orderedSubs = React.useMemo(
    () => [...subtasks].sort((a, b) => a.position - b.position),
    [subtasks]
  );

  const memberName = (uid: string) => members.find((m) => m.userId === uid)?.fullName ?? "Teammate";

  const handleAddSub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTitle.trim()) return;
    const nextPos = (orderedSubs[orderedSubs.length - 1]?.position ?? 0) + 1000;
    const t = subTitle.trim();
    setSubTitle("");
    await onAddSubtask(taskId, t, nextPos);
  };

  const moveSub = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= orderedSubs.length) return;
    const item = orderedSubs[idx];
    let nextPos = item.position;
    if (dir === -1) {
      nextPos = swapIdx === 0 ? orderedSubs[0].position / 2 : (orderedSubs[swapIdx - 1].position + orderedSubs[swapIdx].position) / 2;
    } else {
      nextPos = swapIdx === orderedSubs.length - 1 ? orderedSubs[swapIdx].position + 1000 : (orderedSubs[swapIdx].position + orderedSubs[swapIdx + 1].position) / 2;
    }
    await onReorderSubtask(item.id, nextPos);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    const body = commentBody.trim();
    setCommentBody("");
    await onAddComment(taskId, taskTitle, body);
  };

  return (
    <div className="space-y-5 border-t border-border-main pt-4 text-xs">
      <section className="space-y-2.5">
        <h3 className="flex items-center gap-1.5 font-bold text-text-main">
          <CheckSquare className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Subtasks ({orderedSubs.filter((s) => s.done).length}/{orderedSubs.length})
        </h3>
        <ul className="space-y-1.5">
          {orderedSubs.map((sub, idx) => (
            <li key={sub.id} className="flex items-center justify-between gap-2 rounded-lg border border-border-main bg-bg-secondary/60 px-3 py-1.5">
              <label className="flex flex-1 cursor-pointer items-center gap-2">
                <input type="checkbox" checked={sub.done} disabled={!canEdit} onChange={() => void onToggleSubtask(sub.id, !sub.done)} className="h-4 w-4 accent-accent-primary" />
                <span className={sub.done ? "line-through text-text-muted" : "text-text-main"}>{sub.title}</span>
              </label>
              {canEdit && (
                <div className="flex items-center gap-1">
                  <button type="button" aria-label="Move subtask up" disabled={idx === 0} onClick={() => void moveSub(idx, -1)} className="inline-flex h-7 w-7 items-center justify-center rounded text-text-muted hover:text-text-main disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" aria-label="Move subtask down" disabled={idx === orderedSubs.length - 1} onClick={() => void moveSub(idx, 1)} className="inline-flex h-7 w-7 items-center justify-center rounded text-text-muted hover:text-text-main disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" aria-label="Delete subtask" onClick={() => void onDeleteSubtask(sub.id)} className="inline-flex h-7 w-7 items-center justify-center rounded text-text-muted hover:text-danger-text"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              )}
            </li>
          ))}
        </ul>
        {canEdit && (
          <form onSubmit={handleAddSub} className="flex gap-2">
            <Input value={subTitle} onChange={(e) => setSubTitle(e.target.value)} placeholder="Add subtask..." aria-label="New subtask title" />
            <Button type="submit" size="sm" variant="secondary" disabled={!subTitle.trim()}><Plus className="h-3.5 w-3.5" /></Button>
          </form>
        )}
      </section>

      <section className="space-y-2.5 border-t border-border-main pt-4">
        <h3 className="flex items-center gap-1.5 font-bold text-text-main">
          <MessageSquare className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Comments ({comments.length})
        </h3>
        {comments.length === 0 ? (
          <p className="text-text-muted">No comments yet.</p>
        ) : (
          <ul className="space-y-2">
            {comments.map((c) => (
              <li key={c.id} className="rounded-xl border border-border-main bg-bg-secondary/60 p-3">
                <div className="flex justify-between text-[11px] text-text-muted">
                  <strong className="text-text-main">{memberName(c.authorId)}</strong>
                  <span>{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1 text-text-main">{c.body}</p>
              </li>
            ))}
          </ul>
        )}
        {canEdit && (
          <form onSubmit={handleAddComment} className="flex gap-2">
            <Input value={commentBody} onChange={(e) => setCommentBody(e.target.value)} placeholder="Write a comment..." aria-label="Add comment" />
            <Button type="submit" size="sm" disabled={!commentBody.trim()}><Send className="h-3.5 w-3.5" /></Button>
          </form>
        )}
      </section>

      <section className="space-y-2 border-t border-border-main pt-4">
        <h3 className="font-bold text-text-main">Task Activity ({activities.length})</h3>
        {activities.length === 0 ? <p className="text-text-muted">No recorded events for this task yet.</p> : (
          <ul className="space-y-1.5 text-[11px] text-text-secondary">
            {activities.map((ev) => <li key={ev.id} className="flex justify-between gap-2"><span>{ev.summary}</span><span>{new Date(ev.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></li>)}
          </ul>
        )}
      </section>
    </div>
  );
}
