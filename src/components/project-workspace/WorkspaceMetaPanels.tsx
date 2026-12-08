"use client";

import * as React from "react";
import { CheckCircle2, FileText, Flag, Plus } from "lucide-react";
import type { WorkspaceMilestoneItem, WorkspaceProjectItem } from "@/lib/workspace/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface WorkspaceMetaPanelsProps {
  project: WorkspaceProjectItem;
  milestones: WorkspaceMilestoneItem[];
  onRefresh: () => void;
  onError: (msg: string) => void;
}

export function WorkspaceMetaPanels({ project, milestones, onRefresh, onError }: WorkspaceMetaPanelsProps) {
  const [msTitle, setMsTitle] = React.useState("");
  const [docs, setDocs] = React.useState(project.documentation);
  const [checklist, setChecklist] = React.useState(project.submissionChecklist);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    setDocs(project.documentation);
    setChecklist(project.submissionChecklist);
  }, [project]);

  const addMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim()) return;
    const res = await fetch("/api/workspace/milestones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId: project.workspaceId, title: msTitle }),
    });
    if (!res.ok) { onError("Failed to add milestone."); return; }
    setMsTitle("");
    onRefresh();
  };

  const toggleMilestone = async (id: string, isCompleted: boolean) => {
    const res = await fetch("/api/workspace/milestones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isCompleted: !isCompleted }),
    });
    if (!res.ok) { onError("Failed to update milestone."); return; }
    onRefresh();
  };

  const saveWorkspaceMeta = async (nextChecklist = checklist) => {
    setSavedNotice(null);
    const res = await fetch("/api/workspace/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: project.id,
        workspaceId: project.workspaceId,
        documentation: docs,
        submissionChecklist: nextChecklist,
      }),
    });
    if (!res.ok) { onError("Failed to save workspace notes/checklist."); return; }
    setSavedNotice("Saved to Supabase.");
    onRefresh();
  };

  return (
    <section className="grid gap-4 md:grid-cols-3">
      <div className="space-y-3 rounded-2xl border border-border-main bg-bg-secondary p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-main"><Flag className="h-4 w-4 text-accent-primary" /> Project Milestones</div>
        <form onSubmit={addMilestone} className="flex gap-2">
          <Input value={msTitle} onChange={(e) => setMsTitle(e.target.value)} placeholder="New milestone..." aria-label="Milestone title" />
          <Button type="submit" size="sm" variant="secondary" disabled={!msTitle.trim()}><Plus className="h-4 w-4" /></Button>
        </form>
        {milestones.length > 0 ? (
          <ul className="space-y-1.5 text-xs">
            {milestones.map((m) => (
              <li key={m.id}>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 hover:bg-bg-card">
                  <input type="checkbox" checked={m.isCompleted} onChange={() => void toggleMilestone(m.id, m.isCompleted)} className="h-4 w-4 accent-accent-primary" />
                  <span className={m.isCompleted ? "line-through text-text-muted" : "text-text-main"}>{m.title}</span>
                </label>
              </li>
            ))}
          </ul>
        ) : <p className="text-xs text-text-muted">No milestones added yet.</p>}
      </div>

      <div className="space-y-3 rounded-2xl border border-border-main bg-bg-secondary p-5">
        <div className="flex items-center justify-between text-sm font-semibold text-text-main">
          <span className="inline-flex items-center gap-2"><FileText className="h-4 w-4 text-accent-primary" /> Documentation</span>
          <button type="button" onClick={() => void saveWorkspaceMeta()} className="text-xs font-semibold text-accent-primary hover:underline">Save</button>
        </div>
        <textarea value={docs} onChange={(e) => setDocs(e.target.value)} rows={4} placeholder="Architecture notes, setup steps, endpoints..." className="w-full rounded-lg border border-border-main bg-input-bg p-2.5 text-xs text-text-main" />
      </div>

      <div className="space-y-3 rounded-2xl border border-border-main bg-bg-secondary p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-main"><CheckCircle2 className="h-4 w-4 text-accent-primary" /> Submission Checklist</div>
        <ul className="space-y-1.5 text-xs">
          {checklist.map((item) => (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 hover:bg-bg-card">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => {
                    const next = checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c));
                    setChecklist(next);
                    void saveWorkspaceMeta(next);
                  }}
                  className="h-4 w-4 accent-accent-primary"
                />
                <span className={item.done ? "line-through text-text-muted" : "text-text-main"}>{item.label}</span>
              </label>
            </li>
          ))}
        </ul>
        {savedNotice && <p className="text-xs text-accent-primary">{savedNotice}</p>}
      </div>
    </section>
  );
}
