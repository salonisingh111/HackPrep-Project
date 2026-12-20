"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { WorkspacePageData } from "@/lib/workspace/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceMetaPanels } from "./WorkspaceMetaPanels";
import { WorkspaceTasksBoard } from "./WorkspaceTasksBoard";

export function ProjectWorkspaceClient({ initialData }: { initialData: WorkspacePageData }) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isBusy, setIsBusy] = React.useState(false);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const res = await fetch("/api/workspace/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const json = (await res.json()) as { data: { projectId?: string } | null; error: string | null };
      if (!res.ok || json.error) { setErrorMsg(json.error ?? "Failed to create project."); return; }
      setTitle("");
      router.push(`/project-workspace?projectId=${encodeURIComponent(json.data?.projectId ?? "")}`);
      router.refresh();
    } catch { setErrorMsg("Network error while creating project."); }
    finally { setIsBusy(false); }
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-main pb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Project Workspace</h1>
          <p className="mt-1 text-sm text-text-secondary">Manage tasks, assignees, milestones, documentation, and hackathon submission prep.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {initialData.projects.length > 0 && (
            <select
              aria-label="Select active project"
              value={initialData.activeProject?.id ?? ""}
              onChange={(e) => router.push(`/project-workspace?projectId=${encodeURIComponent(e.target.value)}`)}
              className="h-11 rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main"
            >
              {initialData.projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          )}
          {initialData.activeProject?.sourceValidationId && (
            <Button asChild variant="secondary">
              <Link href={`/project-builder/validator/${encodeURIComponent(initialData.activeProject.sourceValidationId)}`}>
                Validation Report
              </Link>
            </Button>
          )}
          {initialData.activeProject?.sourceBlueprintId && (
            <Button asChild variant="secondary">
              <Link href={`/project-builder/blueprint/${encodeURIComponent(initialData.activeProject.sourceBlueprintId)}`}>
                View Linked Blueprint
              </Link>
            </Button>
          )}
          <Button asChild variant="secondary"><Link href="/dashboard">Back to Dashboard</Link></Button>
        </div>
      </header>

      {initialData.missingTables.length > 0 && (
        <div role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text">
          <strong>Database setup required:</strong> Missing Supabase tables ({initialData.missingTables.join(", ")}). Run <code className="font-mono font-semibold">supabase/FULL_SETUP_SQL_EDITOR.sql</code> once in your Supabase SQL Editor to persist projects and tasks.
        </div>
      )}

      <form onSubmit={handleCreateProject} className="flex flex-col gap-3 rounded-2xl border border-border-main bg-bg-card p-5 sm:flex-row">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Create a new project workspace..." aria-label="New project title" disabled={isBusy} />
        <Button type="submit" disabled={isBusy || title.trim().length < 2} className="shrink-0"><Plus className="h-4 w-4" /> New Project</Button>
      </form>

      {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs text-danger-text">{errorMsg}</p>}

      {initialData.activeProject ? (
        <>
          <WorkspaceTasksBoard
            workspaceId={initialData.activeProject.workspaceId}
            tasks={initialData.tasks}
            teamMembers={initialData.teamMembers}
            onRefresh={() => router.refresh()}
            onError={setErrorMsg}
          />
          <WorkspaceMetaPanels
            project={initialData.activeProject}
            milestones={initialData.milestones}
            onRefresh={() => router.refresh()}
            onError={setErrorMsg}
          />
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center text-sm text-text-secondary">
          Create your first project workspace above to start tracking Kanban tasks, milestones, and submission checklists.
        </div>
      )}
    </div>
  );
}
