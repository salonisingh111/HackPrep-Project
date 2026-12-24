"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Clock3, Layers, Loader2, Plus, RefreshCw } from "lucide-react";
import type { WorkspaceHubData } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { NavigationLoader } from "@/components/ui/NavigationLoader";
import { ImportBlueprintModal } from "./ImportBlueprintModal";
import { ManualProjectModal } from "./ManualProjectModal";
import { WorkspaceFirstRunView } from "./hub/WorkspaceFirstRunView";
import { WorkspaceHubSkeleton } from "./hub/WorkspaceHubSkeleton";
import { WorkspaceProjectsView } from "./hub/WorkspaceProjectsView";

export function WorkspaceHubClient({ initialData }: { initialData: WorkspaceHubData }) {
  const router = useRouter();
  const manualNameRef = React.useRef<HTMLInputElement | null>(null);
  const [hubData, setHubData] = React.useState<WorkspaceHubData>(initialData);
  const [isRetrying, setIsRetrying] = React.useState(false);
  const [retryErrMsg, setRetryErrMsg] = React.useState<string | null>(null);
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [importBlueprintId, setImportBlueprintId] = React.useState<string | undefined>(undefined);
  const [isManualOpen, setIsManualOpen] = React.useState(false);
  const [navLoader, setNavLoader] = React.useState<{ isOpen: boolean; stage: string; error: string | null }>({ isOpen: false, stage: "", error: null });

  React.useEffect(() => {
    setHubData(initialData);
    if (initialData.errorDetails) console.error("Workspace load diagnostic:", initialData.errorDetails);
  }, [initialData]);

  const reloadHubData = async (showSkeleton = false) => {
    setIsRetrying(true);
    if (!showSkeleton) setRetryErrMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/projects", { cache: "no-store" });
      if (res.status === 401) { router.push("/?redirectTo=%2Fproject-workspace"); return; }
      const json = (await res.json()) as { data?: WorkspaceHubData; error: string | null };
      if (!res.ok || !json.data) throw new Error(json.error ?? "Unable to load workspace.");
      setHubData(json.data);
      setRetryErrMsg(null);
      if (json.data.errorDetails) console.error("Workspace load diagnostic:", json.data.errorDetails);
    } catch (err) {
      console.error("Workspace retry failed:", err);
      setRetryErrMsg("Unable to refresh Project Workspace right now. Check your connection and try again.");
    } finally { setIsRetrying(false); }
  };

  const openCreated = (projectId: string) => {
    setIsImportOpen(false);
    setIsManualOpen(false);
    setNavLoader({ isOpen: true, stage: "Opening project Overview...", error: null });
    router.push(`/workspace/${encodeURIComponent(projectId)}/overview`);
  };

  const isPreparingForUser = !hubData.isAdmin && hubData.status === "setup_missing";
  const showNetworkError = hubData.status === "server_error" || Boolean(retryErrMsg);

  if (isRetrying && showNetworkError) return <WorkspaceHubSkeleton />;

  return (
    <div className="hp-cross-fade mx-auto max-w-[1280px] space-y-6 pb-10">
      <header className="hp-hub-enter flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Project Workspace</h1>
          <p className="mt-1 text-sm text-text-secondary">Turn your plan into a working project, and submit it on time.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {hubData.projects.length === 0 ? (
            <Button type="button" variant="secondary" size="sm" disabled={isPreparingForUser} onClick={() => { manualNameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); manualNameRef.current?.focus(); }} className="active:scale-[0.97]">
              Create project manually
            </Button>
          ) : (
            <>
              <Button type="button" variant="secondary" size="sm" disabled={isPreparingForUser} onClick={() => { setImportBlueprintId(undefined); setIsImportOpen(true); }} className="active:scale-[0.97]">
                <Layers className="h-4 w-4" aria-hidden="true" /> Import from Technical Blueprint
              </Button>
              <Button type="button" size="sm" disabled={isPreparingForUser} onClick={() => setIsManualOpen(true)} className="active:scale-[0.97]">
                <Plus className="h-4 w-4" aria-hidden="true" /> Create project manually
              </Button>
            </>
          )}
        </div>
      </header>

      {isPreparingForUser && (
        <div role="status" className="hp-row-collapse flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-5 py-3.5 text-xs text-text-main shadow-[var(--shadow-card)]">
          <span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Project Workspace is being prepared. Please try again shortly.</span>
          <Button type="button" size="sm" variant="secondary" disabled={isRetrying} onClick={() => void reloadHubData(true)} className="active:scale-[0.97]">
            {isRetrying ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />} Retry
          </Button>
        </div>
      )}

      {showNetworkError && (
        <div role="alert" className="hp-row-collapse flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger-border bg-danger-bg px-5 py-3.5 text-xs text-danger-text">
          <span className="inline-flex items-center gap-2"><AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> {retryErrMsg || "Unable to connect to Project Workspace. Please try again."}</span>
          <Button type="button" size="sm" variant="secondary" disabled={isRetrying} onClick={() => void reloadHubData(true)} className="active:scale-[0.97]">
            {isRetrying ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />} Retry
          </Button>
        </div>
      )}

      {hubData.projects.length === 0 ? (
        <WorkspaceFirstRunView
          data={hubData}
          isPreparing={isPreparingForUser}
          isCheckingSetup={isRetrying}
          manualNameRef={manualNameRef}
          onCheckAgain={() => void reloadHubData(false)}
          onConfirmImport={(bpId) => { setImportBlueprintId(bpId); setIsImportOpen(true); }}
          onCreateStart={(stage) => setNavLoader({ isOpen: true, stage, error: null })}
          onCreateFail={(error) => setNavLoader({ isOpen: true, stage: "", error })}
          onCreated={openCreated}
        />
      ) : (
        <WorkspaceProjectsView
          projects={hubData.projects}
          isAdmin={hubData.isAdmin}
          setupHealth={hubData.setupHealth}
          onCheckAgain={() => void reloadHubData(false)}
          onOpenImport={() => { setImportBlueprintId(undefined); setIsImportOpen(true); }}
          onOpenManual={() => setIsManualOpen(true)}
        />
      )}

      <ImportBlueprintModal
        isOpen={isImportOpen}
        initialBlueprintId={importBlueprintId}
        blueprints={hubData.blueprints}
        teams={hubData.teams}
        onClose={() => setIsImportOpen(false)}
        onImportStart={(stage) => setNavLoader({ isOpen: true, stage, error: null })}
        onImportFail={(error) => setNavLoader({ isOpen: true, stage: "", error })}
        onImported={openCreated}
      />
      <ManualProjectModal isOpen={isManualOpen} teams={hubData.teams} onClose={() => setIsManualOpen(false)} onCreated={openCreated} />
      <NavigationLoader isOpen={navLoader.isOpen} title="Preparing Workspace" stageText={navLoader.stage} errorMsg={navLoader.error} onStay={() => setNavLoader({ isOpen: false, stage: "", error: null })} />
    </div>
  );
}
