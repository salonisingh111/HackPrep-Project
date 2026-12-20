"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FolderKanban, Layers, Plus } from "lucide-react";
import type { WorkspaceHubData } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ImportBlueprintModal } from "./ImportBlueprintModal";
import { ManualProjectModal } from "./ManualProjectModal";
import { WorkspaceProjectCard } from "./WorkspaceProjectCard";

export function WorkspaceHubClient({ initialData }: { initialData: WorkspaceHubData }) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<"active" | "all">("active");
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [isManualOpen, setIsManualOpen] = React.useState(false);

  const visibleProjects = React.useMemo(
    () => (filter === "active" ? initialData.projects.filter((p) => p.status !== "archived") : initialData.projects),
    [filter, initialData.projects]
  );

  const openCreated = (projectId: string) => {
    setIsImportOpen(false);
    setIsManualOpen(false);
    router.push(`/workspace/${encodeURIComponent(projectId)}/overview`);
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <header className="hp-report-enter flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">My projects</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Build together from an approved Technical Blueprint or start a project workspace manually.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {initialData.projects.length > 0 && (
            <div className="inline-flex rounded-xl border border-border-main bg-bg-secondary p-1" role="tablist">
              {(["active", "all"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab}
                  onClick={() => setFilter(tab)}
                  className={cn(
                    "min-h-[38px] rounded-lg px-3 text-xs font-medium capitalize transition-colors",
                    filter === tab ? "bg-bg-card text-accent-primary shadow-xs" : "text-text-secondary hover:text-text-main"
                  )}
                >
                  {tab === "active" ? "Active" : `All (${initialData.projects.length})`}
                </button>
              ))}
            </div>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={() => setIsImportOpen(true)}>
            <Layers className="h-4 w-4" aria-hidden="true" /> Import from Technical Blueprint
          </Button>
          <Button type="button" size="sm" onClick={() => setIsManualOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Create project manually
          </Button>
        </div>
      </header>

      {initialData.missingTables.length > 0 && (
        <div role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text">
          <strong>Database setup required:</strong> Run <code className="font-mono font-semibold">supabase/migrations/0014_project_workspace_foundation.sql</code> (or <code className="font-mono font-semibold">supabase/FULL_SETUP_SQL_EDITOR.sql</code>) in Supabase SQL Editor to enable Project Workspace tables and RLS.
        </div>
      )}

      {visibleProjects.length === 0 ? (
        <section className="mx-auto max-w-[680px] rounded-2xl border border-border-main bg-bg-card p-10 text-center shadow-[var(--shadow-card)]">
          <FolderKanban className="mx-auto h-10 w-10 text-accent-primary" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-text-main">No workspace projects yet</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Import an approved Technical Blueprint with roadmap tasks and docs, or create a blank project manually.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={() => setIsImportOpen(true)}>
              <Layers className="h-4 w-4" aria-hidden="true" /> Import from Technical Blueprint
            </Button>
            <Button type="button" variant="secondary" onClick={() => setIsManualOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Create project manually
            </Button>
          </div>
        </section>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <WorkspaceProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      <ImportBlueprintModal
        isOpen={isImportOpen}
        blueprints={initialData.blueprints}
        teams={initialData.teams}
        onClose={() => setIsImportOpen(false)}
        onImported={openCreated}
      />

      <ManualProjectModal
        isOpen={isManualOpen}
        teams={initialData.teams}
        onClose={() => setIsManualOpen(false)}
        onCreated={openCreated}
      />
    </div>
  );
}
