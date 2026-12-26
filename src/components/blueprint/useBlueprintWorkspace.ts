"use client";

import * as React from "react";
import { areAllCoreSectionsReviewed, countUnverifiedApiItems } from "@/lib/blueprint/mappers";
import { openBlueprintPrintWindow } from "@/lib/blueprint/sql-export";
import { emitNotificationsUpdated } from "@/lib/notifications/client";
import type {
  BlueprintProjectContext,
  BlueprintRevisionEntry,
  BlueprintSectionKey,
  BlueprintSectionStatusMap,
  BlueprintSections,
  BlueprintStatus,
  SavedBlueprintRecord,
} from "@/lib/blueprint/types";

export function useBlueprintWorkspace(initialRecord: SavedBlueprintRecord) {
  const [context, setContext] = React.useState<BlueprintProjectContext>(initialRecord.projectContext);
  const [sections, setSections] = React.useState<BlueprintSections>(initialRecord.sections);
  const [sectionStatus, setSectionStatus] = React.useState<BlueprintSectionStatusMap>(initialRecord.sectionStatus);
  const [outdatedSections, setOutdatedSections] = React.useState<BlueprintSectionKey[]>([]);
  const [status, setStatus] = React.useState<BlueprintStatus>(initialRecord.status);
  const [revision, setRevision] = React.useState<number>(initialRecord.revision);
  const [viewedRevision, setViewedRevision] = React.useState<number>(initialRecord.revision);
  const [revisions, setRevisions] = React.useState<BlueprintRevisionEntry[]>(initialRecord.revisions);
  const [savedAt, setSavedAt] = React.useState<string>(initialRecord.updatedAt);
  const [hasUnsaved, setHasUnsaved] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isContextOpen, setIsContextOpen] = React.useState(false);
  const [isContextBusy, setIsContextBusy] = React.useState(false);
  const [regenModalKey, setRegenModalKey] = React.useState<Exclude<BlueprintSectionKey, "summary"> | null>(null);
  const [regeneratingKey, setRegeneratingKey] = React.useState<BlueprintSectionKey | null>(null);
  const [highlightedKey, setHighlightedKey] = React.useState<BlueprintSectionKey | null>(null);
  const [undoSnapshot, setUndoSnapshot] = React.useState<{
    sections: BlueprintSections;
    sectionStatus: BlueprintSectionStatusMap;
  } | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);

  const isReadOnly = viewedRevision !== revision;

  const notify = React.useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  React.useEffect(() => {
    if (!hasUnsaved) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsaved]);

  const persistDraftOrSave = React.useCallback(
    async (targetStatus?: BlueprintStatus, silent = false) => {
      if (isReadOnly) return;
      setIsSaving(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/blueprint", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            blueprintId: initialRecord.id,
            projectContext: context,
            sections,
            sectionStatus,
            status: targetStatus ?? (status === "draft" ? "saved" : status),
            notifySave: !silent,
          }),
        });
        const json = (await res.json()) as {
          data?: { revision: number; updatedAt: string; blueprint?: SavedBlueprintRecord };
          error: string | null;
        };
        if (!res.ok || json.error || !json.data) {
          if (!silent) setErrorMsg(json.error ?? "Unable to save blueprint.");
          return;
        }
        setRevision(json.data.revision);
        setViewedRevision(json.data.revision);
        setSavedAt(json.data.updatedAt);
        if (json.data.blueprint) {
          setSections(json.data.blueprint.sections);
          setRevisions(json.data.blueprint.revisions);
          setStatus(json.data.blueprint.status);
        } else if (targetStatus) {
          setStatus(targetStatus);
        }
        setHasUnsaved(false);
        if (!silent) {
          notify("Blueprint saved");
          emitNotificationsUpdated();
        }
      } catch {
        if (!silent) setErrorMsg("Network error while saving blueprint.");
      } finally {
        setIsSaving(false);
      }
    },
    [context, initialRecord.id, isReadOnly, notify, sectionStatus, sections, status]
  );

  // Autosave every 30 seconds while unsaved changes exist
  React.useEffect(() => {
    if (!hasUnsaved || isReadOnly) return;
    const id = setInterval(() => {
      void persistDraftOrSave(status === "approved" ? "saved" : status, true);
    }, 30_000);
    return () => clearInterval(id);
  }, [hasUnsaved, isReadOnly, persistDraftOrSave, status]);

  const markReviewed = (key: BlueprintSectionKey) => {
    if (isReadOnly) return;
    const nextStatus: BlueprintSectionStatusMap = {
      ...sectionStatus,
      [key]: sectionStatus[key] === "reviewed" ? "not_reviewed" : "reviewed",
    };
    setSectionStatus(nextStatus);
    setOutdatedSections((p) => p.filter((x) => x !== key));
    setHasUnsaved(true);
  };

  const updateSectionData = <K extends Exclude<BlueprintSectionKey, "summary">>(
    key: K,
    val: BlueprintSections[K]
  ) => {
    if (isReadOnly) return;
    setSections((prev) => ({ ...prev, [key]: val }));
    setSectionStatus((prev) => ({ ...prev, [key]: "edited" }));
    setOutdatedSections((p) => p.filter((x) => x !== key));
    setHasUnsaved(true);
  };

  const runRegenerateSection = async (key: Exclude<BlueprintSectionKey, "summary">, note: string) => {
    setRegeneratingKey(key);
    setErrorMsg(null);
    setUndoSnapshot({ sections, sectionStatus });

    try {
      const res = await fetch("/api/blueprint/regenerate-section", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprintId: initialRecord.id, sectionKey: key, note }),
      });
      const json = (await res.json()) as {
        data?: {
          sections: BlueprintSections;
          sectionStatus: BlueprintSectionStatusMap;
          revision: number;
          updatedAt: string;
        };
        error: string | null;
      };
      if (!res.ok || json.error || !json.data) {
        setErrorMsg(json.error ?? "Section regeneration failed.");
        return;
      }
      setSections(json.data.sections);
      setSectionStatus(json.data.sectionStatus);
      setRevision(json.data.revision);
      setViewedRevision(json.data.revision);
      setSavedAt(json.data.updatedAt);
      setOutdatedSections((p) => p.filter((x) => x !== key));
      setHasUnsaved(false);
      setRegenModalKey(null);
      setHighlightedKey(key);
      setTimeout(() => setHighlightedKey((cur) => (cur === key ? null : cur)), 1500);
      notify(`Updated ${key} section cleanly`);
    } catch {
      setErrorMsg("Network error regenerating section. Previous section kept.");
    } finally {
      setRegeneratingKey(null);
    }
  };

  const undoLastRegen = () => {
    if (!undoSnapshot) return;
    setSections(undoSnapshot.sections);
    setSectionStatus(undoSnapshot.sectionStatus);
    setUndoSnapshot(null);
    setHasUnsaved(true);
    notify("Restored previous section version");
  };

  const saveContextOnly = async (nextCtx: BlueprintProjectContext) => {
    setIsContextBusy(true);
    setContext(nextCtx);
    setOutdatedSections(["stack", "architecture", "database", "apis", "roadmap", "team", "structure"]);
    setIsContextOpen(false);
    setIsContextBusy(false);
    setHasUnsaved(true);
    notify("Context updated — sections marked Outdated");
  };

  const saveAndRegenerateAll = async (nextCtx: BlueprintProjectContext) => {
    setIsContextBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/blueprint/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprintId: initialRecord.id, projectContext: nextCtx }),
      });
      const json = (await res.json()) as {
        data?: { revision: number; sections: BlueprintSections };
        error: string | null;
      };
      if (!res.ok || json.error || !json.data) {
        setErrorMsg(json.error ?? "Failed to regenerate blueprint.");
        return;
      }
      setContext(nextCtx);
      setSections(json.data.sections);
      setRevision(json.data.revision);
      setViewedRevision(json.data.revision);
      setOutdatedSections([]);
      setHasUnsaved(false);
      setIsContextOpen(false);
      notify("All sections regenerated for updated context");
    } finally {
      setIsContextBusy(false);
    }
  };

  const activeRevEntry = revisions.find((r) => r.revision === viewedRevision);
  const displayedSections = isReadOnly && activeRevEntry ? activeRevEntry.sections : sections;
  const displayedContext = isReadOnly && activeRevEntry ? activeRevEntry.projectContext : context;

  return {
    id: initialRecord.id,
    context: displayedContext,
    sections: displayedSections,
    sectionStatus,
    outdatedSections,
    status,
    revision,
    viewedRevision,
    setViewedRevision,
    revisions,
    savedAt,
    hasUnsaved,
    isSaving,
    isReadOnly,
    isContextOpen,
    setIsContextOpen,
    isContextBusy,
    regenModalKey,
    setRegenModalKey,
    regeneratingKey,
    highlightedKey,
    canUndoRegen: Boolean(undoSnapshot),
    isSummaryUnlocked: areAllCoreSectionsReviewed(sectionStatus),
    hasUnverifiedApis: countUnverifiedApiItems(displayedSections) > 0,
    errorMsg,
    toastMsg,
    notify,
    markReviewed,
    updateSectionData,
    runRegenerateSection,
    undoLastRegen,
    saveBlueprint: () => void persistDraftOrSave("saved", false),
    saveContextOnly,
    saveAndRegenerateAll,
    exportPdf: () => {
      const ok = openBlueprintPrintWindow(displayedContext, displayedSections, viewedRevision);
      notify(ok ? "Blueprint PDF downloaded." : "Unable to download blueprint PDF.");
    },
  };
}
