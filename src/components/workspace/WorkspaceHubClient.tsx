"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Layers, Plus, RefreshCw } from "lucide-react";
import type { WorkspaceHubData } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { ImportBlueprintModal } from "./ImportBlueprintModal";
import { ManualProjectModal } from "./ManualProjectModal";
import { WorkspaceFirstRunView } from "./hub/WorkspaceFirstRunView";
import { WorkspaceProjectsView } from "./hub/WorkspaceProjectsView";

export function WorkspaceHubClient({ initialData }: { initialData: WorkspaceHubData }) {
  const router = useRouter();
  const manualNameRef = React.useRef<HTMLInputElement | null>(null);
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [importBlueprintId, setImportBlueprintId] = React.useState<string | undefined>(undefined);
  const [isManualOpen, setIsManualOpen] = React.useState(false);

  const openCreated = (projectId: string) => {
    setIsImportOpen(false);
    setIsManualOpen(false);
    router.push(`/workspace/${encodeURIComponent(projectId)}/overview`);
  };

  const openImportWithId = (bpId?: string) => {
    setImportBlueprintId(bpId);
    setIsImportOpen(true);
  };

  const focusInlineManualForm = () => {
    manualNameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    manualNameRef.current?.focus();
  };

  const isUnavailableForUser = !initialData.isAdmin && initialData.missingTables.length > 0;

  return (
    <div className="mx-auto max-w-[1280px] space-y-6 pb-10">
      <header className="hp-report-enter flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Project Workspace</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Turn your plan into a working project, and submit it on time.
          </p>
        </div>

        {!isUnavailableForUser && (
          <div className="flex flex-wrap items-center gap-2.5">
            {initialData.projects.length === 0 ? (
              <Button type="button" variant="secondary" size="sm" onClick={focusInlineManualForm}>
                Create project manually
              </Button>
            ) : (
              <>
                <Button type="button" variant="secondary" size="sm" onClick={() => openImportWithId()}>
                  <Layers className="h-4 w-4" aria-hidden="true" /> Import Blueprint
                </Button>
                <Button type="button" size="sm" onClick={() => setIsManualOpen(true)}>
                  <Plus className="h-4 w-4" aria-hidden="true" /> Create project manually
                </Button>
              </>
            )}
          </div>
        )}
      </header>

      {isUnavailableForUser ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-5 py-4 text-xs text-text-main shadow-[var(--shadow-card)]">
          <span>Project Workspace is temporarily unavailable.</span>
          <Button type="button" size="sm" variant="secondary" onClick={() => router.refresh()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
          </Button>
        </div>
      ) : initialData.projects.length === 0 ? (
        <WorkspaceFirstRunView
          data={initialData}
          manualNameRef={manualNameRef}
          onConfirmImport={(bpId) => openImportWithId(bpId)}
          onCreated={openCreated}
        />
      ) : (
        <WorkspaceProjectsView
          projects={initialData.projects}
          isAdmin={initialData.isAdmin}
          missingTables={initialData.missingTables}
          onOpenImport={() => openImportWithId()}
          onOpenManual={() => setIsManualOpen(true)}
        />
      )}

      <ImportBlueprintModal
        isOpen={isImportOpen}
        initialBlueprintId={importBlueprintId}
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
