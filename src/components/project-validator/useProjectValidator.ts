"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import type { StructuredRevisionDiff } from "@/lib/project-validator/diff";
import {
  isValidatorInputComplete,
  mapImportableToInput,
  VALIDATOR_IMPORT_STORAGE_KEY,
} from "@/lib/project-validator/mappers";
import { emitNotificationsUpdated } from "@/lib/notifications/client";
import { useBlueprintTransition } from "./useBlueprintTransition";
import {
  countInputDifferences,
  readLocalValidatorDraft,
  writeLocalValidatorDraft,
} from "@/lib/project-validator/storage";
import {
  EMPTY_VALIDATOR_INPUT,
  type ImportableDiscoveryIdea,
  type ProjectValidationReport,
  type ProjectValidatorInput,
  type SavedValidationRecord,
  type ValidationRevisionEntry,
  type ValidationStatus,
  type ValidatorFixItem,
} from "@/lib/project-validator/types";

interface UseProjectValidatorArgs {
  initialInput: ProjectValidatorInput | null;
  initialRecord?: SavedValidationRecord | null;
  serverImportableIdeas: ImportableDiscoveryIdea[];
  initialHistory: SavedValidationRecord[];
}

export function useProjectValidator({
  initialInput,
  initialRecord = null,
  serverImportableIdeas,
  initialHistory,
}: UseProjectValidatorArgs) {
  const router = useRouter();
  const nameRef = React.useRef<HTMLInputElement>(null);
  const undoTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeTab, setActiveTab] = React.useState<"new" | "saved">("new");
  const [input, setInput] = React.useState<ProjectValidatorInput>(
    initialRecord?.draftInput ?? initialInput ?? initialRecord?.input ?? EMPTY_VALIDATOR_INPUT
  );
  const [validatedInput, setValidatedInput] = React.useState<ProjectValidatorInput | null>(
    initialRecord?.input ?? null
  );
  const [report, setReport] = React.useState<ProjectValidationReport | null>(
    initialRecord?.report ?? null
  );
  const [activeRecordId, setActiveRecordId] = React.useState<string | null>(initialRecord?.id ?? null);
  const [revision, setRevision] = React.useState<number>(initialRecord?.revision ?? 1);
  const [viewedRevision, setViewedRevision] = React.useState<number>(initialRecord?.revision ?? 1);
  const [revisions, setRevisions] = React.useState<ValidationRevisionEntry[]>(
    initialRecord?.revisions ?? []
  );
  const [status, setStatus] = React.useState<ValidationStatus>(initialRecord?.status ?? "validated");
  const [updatedAt, setUpdatedAt] = React.useState<string>(
    initialRecord?.updatedAt ?? new Date().toISOString()
  );
  const [diff, setDiff] = React.useState<StructuredRevisionDiff | null>(null);
  const [showWhatChanged, setShowWhatChanged] = React.useState<boolean>(false);
  const [resolvedFixes, setResolvedFixes] = React.useState<string[]>(initialRecord?.resolvedFixes ?? []);
  const [viewMode, setViewMode] = React.useState<"input" | "report">(initialRecord ? "report" : "input");
  const [focusField, setFocusField] = React.useState<keyof ProjectValidatorInput | null>(null);
  const [history, setHistory] = React.useState<SavedValidationRecord[]>(initialHistory);
  const [importableIdeas] = React.useState<ImportableDiscoveryIdea[]>(serverImportableIdeas);
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSavingReport, setIsSavingReport] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [isHighlighted, setIsHighlighted] = React.useState(false);
  const [undoSnapshot, setUndoSnapshot] = React.useState<{
    input: ProjectValidatorInput;
    resolvedFixes: string[];
    title: string;
  } | null>(null);

  const draftChangeCount = React.useMemo(
    () => (report ? countInputDifferences(input, validatedInput) : 0),
    [input, validatedInput, report]
  );

  const showToast = React.useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  // Warn before unloading tab when unvalidated/unsaved draft edits exist
  React.useEffect(() => {
    if (draftChangeCount === 0) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [draftChangeCount]);

  // Restore Idea Discovery handoff or saved draft on mount
  React.useEffect(() => {
    if (initialRecord || initialInput) return;
    try {
      const imported = sessionStorage.getItem(VALIDATOR_IMPORT_STORAGE_KEY);
      if (imported) {
        const parsed = JSON.parse(imported) as ProjectValidatorInput;
        sessionStorage.removeItem(VALIDATOR_IMPORT_STORAGE_KEY);
        if (parsed.projectName) {
          setInput(parsed);
          return;
        }
      }
      const savedDraft = readLocalValidatorDraft();
      if (savedDraft) {
        setActiveRecordId(savedDraft.recordId);
        setRevision(savedDraft.revision || 1);
        setViewedRevision(savedDraft.revision || 1);
        setInput(savedDraft.input);
        setValidatedInput(savedDraft.validatedInput);
        setReport(savedDraft.report);
        setResolvedFixes(savedDraft.resolvedFixes ?? []);
        if (savedDraft.report && savedDraft.viewMode === "report") {
          setViewMode("report");
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, [initialRecord, initialInput]);

  // Persist local draft immediately
  React.useEffect(() => {
    writeLocalValidatorDraft({
      recordId: activeRecordId,
      revision,
      input,
      validatedInput,
      report,
      resolvedFixes,
      viewMode,
    });
  }, [activeRecordId, revision, input, validatedInput, report, resolvedFixes, viewMode]);

  // Debounced DB sync of draftInput + resolvedFixes when working on an existing saved validation
  React.useEffect(() => {
    if (!activeRecordId || !report) return;
    const t = setTimeout(() => {
      void fetch("/api/validate", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          validationId: activeRecordId,
          draftInput: draftChangeCount > 0 ? input : null,
          resolvedFixes,
        }),
      }).catch(() => {});
    }, 650);
    return () => clearTimeout(t);
  }, [activeRecordId, report, input, resolvedFixes, draftChangeCount]);

  const handleFieldChange = (field: keyof ProjectValidatorInput, value: string | string[]) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const handleNewProject = () => {
    setActiveTab("new");
    setActiveRecordId(null);
    setInput(EMPTY_VALIDATOR_INPUT);
    setValidatedInput(null);
    setReport(null);
    setRevisions([]);
    setDiff(null);
    setShowWhatChanged(false);
    setResolvedFixes([]);
    setRevision(1);
    setViewedRevision(1);
    setStatus("validated");
    setViewMode("input");
    setFocusField(null);
    setErrorMsg(null);
    setTimeout(() => nameRef.current?.focus(), 60);
  };

  const selectImportedIdea = (idea: ImportableDiscoveryIdea) => {
    setActiveTab("new");
    setActiveRecordId(null);
    setInput(mapImportableToInput(idea));
    setValidatedInput(null);
    setReport(null);
    setRevisions([]);
    setDiff(null);
    setShowWhatChanged(false);
    setResolvedFixes([]);
    setViewMode("input");
    setIsImportOpen(false);
    setErrorMsg(null);
  };

  const loadSavedRecord = (record: SavedValidationRecord) => {
    setActiveTab("new");
    setActiveRecordId(record.id);
    setInput(record.draftInput ?? record.input);
    setValidatedInput(record.input);
    setReport(record.report);
    setRevision(record.revision);
    setViewedRevision(record.revision);
    setRevisions(record.revisions ?? []);
    setStatus(record.status);
    setUpdatedAt(record.updatedAt);
    setResolvedFixes(record.resolvedFixes ?? []);
    setDiff(null);
    setShowWhatChanged(false);
    setViewMode("report");
    setErrorMsg(null);
    if ((record.revisions ?? []).length === 0) {
      router.push(`/project-builder/validator/${record.id}`);
    }
  };

  const runValidation = async (isRevalidate: boolean) => {
    if (!isValidatorInputComplete(input)) {
      setErrorMsg("Fill all 6 required fields (min 10 chars for problem and solution).");
      return;
    }
    setActiveTab("new");
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          existingValidationId: isRevalidate ? activeRecordId : null,
          previousReport: isRevalidate ? report : null,
        }),
      });
      const json = (await res.json()) as {
        data: {
          validationId: string | null;
          projectId?: string | null;
          revision: number;
          status: ValidationStatus;
          input: ProjectValidatorInput;
          report: ProjectValidationReport;
          revisions: ValidationRevisionEntry[];
          createdAt: string;
          updatedAt: string;
          diff: StructuredRevisionDiff | null;
          dbWarning?: string | null;
        } | null;
        error: string | null;
      };

      if (!res.ok || json.error || !json.data) {
        setErrorMsg(json.error ?? "Unable to validate your project.");
        return;
      }

      const d = json.data;
      setActiveRecordId(d.validationId);
      setInput(d.input);
      setValidatedInput(d.input);
      setReport(d.report);
      setRevision(d.revision);
      setViewedRevision(d.revision);
      setRevisions(d.revisions ?? []);
      setStatus(d.status);
      setUpdatedAt(d.updatedAt);
      setDiff(d.diff);
      setShowWhatChanged(Boolean(d.diff));
      setResolvedFixes([]);
      setViewMode("report");
      setFocusField(null);
      if (d.dbWarning) {
        setErrorMsg(`Report generated, but Supabase persistence failed: ${d.dbWarning}`);
      }

      if (d.diff) {
        setIsHighlighted(true);
        setTimeout(() => setIsHighlighted(false), 1500);
      }

      if (d.validationId) {
        const nextRec: SavedValidationRecord = {
          id: d.validationId,
          projectId: d.projectId ?? d.input.projectId ?? null,
          sourceIdeaId: d.input.sourceIdeaId,
          status: d.status,
          revision: d.revision,
          input: d.input,
          draftInput: null,
          resolvedFixes: [],
          report: d.report,
          revisions: d.revisions ?? [],
          createdAt: d.createdAt,
          updatedAt: d.updatedAt,
        };
        setHistory((prev) => [nextRec, ...prev.filter((r) => r.id !== d.validationId)]);
      }
    } catch {
      setErrorMsg("Network error while validating. Your inputs were kept — click Retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleFix = (title: string) => {
    setResolvedFixes((prev) =>
      prev.includes(title) ? prev.filter((x) => x !== title) : [...prev, title]
    );
  };

  const handleApplyActionFix = (item: ValidatorFixItem) => {
    const field = item.field_to_update === "problemStatement" ? "problemStatement" : "proposedSolution";
    const before = field === "problemStatement" ? input.problemStatement : input.proposedSolution;
    const after = item.suggested_value?.trim() || `${before} (Scope focused: ${item.title})`;

    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoSnapshot({ input, resolvedFixes, title: item.title });
    undoTimerRef.current = setTimeout(() => setUndoSnapshot(null), 10_000);

    setInput((prev) => ({ ...prev, [field]: after }));
    setResolvedFixes((prev) => (prev.includes(item.title) ? prev : [...prev, item.title]));
    showToast("Fix applied to draft — click Revalidate to update the report.");
  };

  const handleSaveMissingInfoFix = (item: ValidatorFixItem, value: string) => {
    const clean = value.trim();
    if (!clean) return;
    const listVal = clean.split(",").map((s) => s.trim()).filter(Boolean);
    setInput((prev) => {
      if (item.field_to_update === "techStack") {
        return { ...prev, techStack: Array.from(new Set([...prev.techStack, ...listVal])) };
      }
      if (item.field_to_update === "teamSkills") {
        return { ...prev, teamSkills: Array.from(new Set([...prev.teamSkills, ...listVal])) };
      }
      if (item.field_to_update === "targetUsers") {
        return { ...prev, targetUsers: clean };
      }
      return { ...prev, judgingCriteria: prev.judgingCriteria ? `${prev.judgingCriteria}; ${clean}` : clean };
    });
    setResolvedFixes((prev) => (prev.includes(item.title) ? prev : [...prev, item.title]));
    showToast("Saved missing info to project brief — Revalidate enabled.");
  };

  const handleUndoLastFix = () => {
    if (!undoSnapshot) return;
    setInput(undoSnapshot.input);
    setResolvedFixes(undoSnapshot.resolvedFixes);
    setUndoSnapshot(null);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    showToast("Reverted applied fix.");
  };

  const handleMoveFeatureToOptional = (title: string) => {
    setReport((prev) => {
      if (!prev) return prev;
      const target = prev.features.must_have.find((f) => f.title === title);
      if (!target) return prev;
      return {
        ...prev,
        features: {
          ...prev.features,
          must_have: prev.features.must_have.filter((f) => f.title !== title),
          optional: [...prev.features.optional, target],
        },
      };
    });
    setInput((prev) => ({
      ...prev,
      proposedSolution: `${prev.proposedSolution.trim()} (Moved "${title}" to optional scope.)`,
    }));
    showToast(`Moved "${title}" to optional and updated draft.`);
  };

  const handleSaveTeamSkillsInline = (skills: string[]) => {
    setInput((prev) => ({ ...prev, teamSkills: skills }));
    showToast("Team skills saved to draft — click Revalidate to score skill readiness.");
  };

  const handleSaveReport = async () => {
    if (!activeRecordId) {
      showToast("Validate your project first before saving.");
      return;
    }
    setIsSavingReport(true);
    try {
      const res = await fetch("/api/validate", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          validationId: activeRecordId,
          status: "saved",
          draftInput: draftChangeCount > 0 ? input : null,
          resolvedFixes,
        }),
      });
      const json = (await res.json()) as { data?: { updatedAt?: string }; error: string | null };
      if (!res.ok || json.error) {
        setErrorMsg(json.error ?? "Unable to save report.");
        return;
      }
      const nextTime = json.data?.updatedAt ?? new Date().toISOString();
      setStatus("saved");
      setUpdatedAt(nextTime);
      setHistory((prev) =>
        prev.map((r) => (r.id === activeRecordId ? { ...r, status: "saved", updatedAt: nextTime } : r))
      );
      showToast("Report saved");
      emitNotificationsUpdated();
    } catch {
      setErrorMsg("Network error while saving report.");
    } finally {
      setIsSavingReport(false);
    }
  };

  const handleRenameRecord = async (id: string, nextName: string) => {
    const clean = nextName.trim();
    if (clean.length < 2) return;
    const res = await fetch("/api/validate", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ validationId: id, projectName: clean }),
    });
    if (!res.ok) return;
    setHistory((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, input: { ...r.input, projectName: clean }, updatedAt: new Date().toISOString() } : r
      )
    );
    if (activeRecordId === id) setInput((p) => ({ ...p, projectName: clean }));
    showToast("Report renamed");
  };

  const handleDeleteRecord = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/validate?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setHistory((prev) => prev.filter((r) => r.id !== id));
        if (activeRecordId === id) handleNewProject();
        showToast("Report deleted");
        emitNotificationsUpdated();
      }
    } finally {
      setDeletingId(null);
    }
  };

  const displayedRevisionEntry = React.useMemo(
    () => revisions.find((r) => r.revision === viewedRevision) ?? null,
    [revisions, viewedRevision]
  );

  const displayedReport =
    viewedRevision !== revision && displayedRevisionEntry ? displayedRevisionEntry.report : report;
  const displayedInput =
    viewedRevision !== revision && displayedRevisionEntry ? displayedRevisionEntry.inputSnapshot : input;

  const transition = useBlueprintTransition({
    activeRecordId,
    revision,
    input,
    report,
    resolvedFixes,
    draftChangeCount,
    onPersistedValidation: (nextTime) => {
      setStatus("saved");
      setUpdatedAt(nextTime);
      setHistory((prev) =>
        prev.map((r) => (r.id === activeRecordId ? { ...r, status: "saved", updatedAt: nextTime } : r))
      );
    },
  });

  return {
    nameRef,
    activeTab,
    setActiveTab,
    input,
    displayedInput,
    report,
    displayedReport,
    activeRecordId,
    revision,
    viewedRevision,
    setViewedRevision,
    revisions,
    status,
    updatedAt,
    diff,
    showWhatChanged,
    setShowWhatChanged,
    resolvedFixes,
    draftChangeCount,
    focusField,
    setFocusField,
    viewMode,
    setViewMode,
    history,
    importableIdeas,
    isImportOpen,
    setIsImportOpen,
    isSubmitting,
    isSavingReport,
    deletingId,
    errorMsg,
    toastMessage,
    showToast,
    isHighlighted,
    undoBannerText: undoSnapshot?.title ?? null,
    handleFieldChange,
    handleNewProject,
    selectImportedIdea,
    loadSavedRecord,
    runValidation,
    handleToggleFix,
    handleApplyActionFix,
    handleSaveMissingInfoFix,
    handleUndoLastFix,
    handleMoveFeatureToOptional,
    handleSaveTeamSkillsInline,
    handleSaveReport,
    handleRenameRecord,
    handleDeleteRecord,
    transition,
  };
}
