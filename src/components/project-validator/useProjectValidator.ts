"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { DiscoveryIdea, DiscoverySessionPayload } from "@/lib/idea-discovery/types";
import { computeStructuredRevisionDiff, type StructuredRevisionDiff } from "@/lib/project-validator/diff";
import { handoffValidatedIdeaToBlueprint, mapDiscoveryIdeaToInput, mapImportableToInput } from "@/lib/project-validator/mappers";
import {
  EMPTY_VALIDATOR_INPUT,
  type ImportableDiscoveryIdea,
  type ProjectValidationReport,
  type ProjectValidatorInput,
  type SavedValidationRecord,
  type ValidationStatus,
} from "@/lib/project-validator/types";
import { DISCOVERY_RESULTS_STORAGE_KEY, VALIDATOR_HANDOFF_KEY } from "@/components/project-builder/idea-discovery/useIdeaResults";

function draftKey(id: string | null) {
  return `hackprep_validator_draft_${id ?? "session"}`;
}

export function useProjectValidator(params: {
  initialInput: ProjectValidatorInput | null;
  initialRecord?: SavedValidationRecord | null;
  serverImportableIdeas: ImportableDiscoveryIdea[];
  initialHistory: SavedValidationRecord[];
}) {
  const router = useRouter();
  const nameRef = React.useRef<HTMLInputElement>(null);
  const initRec = params.initialRecord ?? null;

  const [viewMode, setViewMode] = React.useState<"input" | "report">(initRec ? "report" : "input");
  const [input, setInput] = React.useState<ProjectValidatorInput>(initRec?.input ?? params.initialInput ?? EMPTY_VALIDATOR_INPUT);
  const [validatedInput, setValidatedInput] = React.useState<ProjectValidatorInput | null>(initRec?.input ?? null);
  const [report, setReport] = React.useState<ProjectValidationReport | null>(initRec?.report ?? null);
  const [revision, setRevision] = React.useState(initRec?.revision ?? 1);
  const [status, setStatus] = React.useState<ValidationStatus>(initRec?.status ?? "validated");
  const [updatedAt, setUpdatedAt] = React.useState(initRec?.updatedAt ?? new Date().toISOString());
  const [activeRecordId, setActiveRecordId] = React.useState<string | null>(initRec?.id ?? null);
  const [resolvedFixes, setResolvedFixes] = React.useState<string[]>([]);
  const [diff, setDiff] = React.useState<StructuredRevisionDiff | null>(() =>
    initRec && initRec.revisions.length >= 2
      ? computeStructuredRevisionDiff(initRec.revisions[1].report, initRec.revisions[0].report)
      : null
  );
  const [isHighlighted, setIsHighlighted] = React.useState(false);
  const [history, setHistory] = React.useState<SavedValidationRecord[]>(params.initialHistory);
  const [importableIdeas, setImportableIdeas] = React.useState<ImportableDiscoveryIdea[]>(params.serverImportableIdeas);
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSavingReport, setIsSavingReport] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    try {
      const resultsRaw = window.sessionStorage.getItem(DISCOVERY_RESULTS_STORAGE_KEY);
      if (resultsRaw) {
        const parsed = JSON.parse(resultsRaw) as DiscoverySessionPayload;
        if (Array.isArray(parsed?.ideas) && parsed.ideas.length > 0) {
          const seen = new Set(params.serverImportableIdeas.map((i) => i.projectName.toLowerCase()));
          const extra: ImportableDiscoveryIdea[] = parsed.ideas
            .filter((i) => !seen.has(i.title.toLowerCase()))
            .map((idea, idx) => ({
              id: `session-${idx}-${idea.title}`,
              sourceLabel: "Recent Discovery",
              projectName: idea.title,
              domain: parsed.brief?.domain ?? "",
              targetUsers: idea.targetUsers.join(", "),
              problemStatement: idea.problem,
              proposedSolution: idea.solution,
              teamSize: parsed.brief?.teamSize ?? "",
              developmentTime: parsed.brief?.availableTime ?? idea.scope,
              techStack: idea.techStack,
              createdAt: new Date().toISOString(),
            }));
          if (extra.length > 0) setImportableIdeas([...extra, ...params.serverImportableIdeas]);
        }
      }

      const savedDraftRaw = window.localStorage.getItem(draftKey(initRec?.id ?? null));
      if (savedDraftRaw) {
        const draft = JSON.parse(savedDraftRaw) as {
          input?: ProjectValidatorInput;
          resolvedFixes?: string[];
          report?: ProjectValidationReport | null;
        };
        if (draft.input) setInput(draft.input);
        if (Array.isArray(draft.resolvedFixes)) setResolvedFixes(draft.resolvedFixes);
        if (!initRec && draft.report) {
          setReport(draft.report);
          setValidatedInput(draft.input ?? null);
        }
        return;
      }

      if (initRec || params.initialInput) return;
      const handoffRaw = window.sessionStorage.getItem(VALIDATOR_HANDOFF_KEY);
      if (handoffRaw) {
        const idea = JSON.parse(handoffRaw) as DiscoveryIdea;
        if (idea?.title) setInput(mapDiscoveryIdeaToInput(idea));
      }
    } catch { /* Ignore storage errors. */ }
  }, [initRec, params.initialInput, params.serverImportableIdeas]);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(
        draftKey(activeRecordId),
        JSON.stringify({ input, resolvedFixes, report: activeRecordId ? undefined : report })
      );
    } catch { /* Ignore storage errors. */ }
  }, [activeRecordId, input, resolvedFixes, report]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 3000);
  };

  const applyFixTextToInput = (fixText: string) => {
    setInput((prev) => {
      if (prev.proposedSolution.includes(fixText)) return prev;
      return {
        ...prev,
        proposedSolution: `${prev.proposedSolution.trim()}\n- ${fixText}`.slice(0, 2500),
      };
    });
  };

  const handleToggleFix = (fixText: string) => {
    setResolvedFixes((prev) => {
      const exists = prev.includes(fixText);
      if (!exists) applyFixTextToInput(fixText);
      return exists ? prev.filter((item) => item !== fixText) : [...prev, fixText];
    });
  };

  const handleApplySingleFix = (fixText: string) => {
    applyFixTextToInput(fixText);
    setResolvedFixes((prev) => (prev.includes(fixText) ? prev : [...prev, fixText]));
  };

  const hasDraftChanges = Boolean(
    validatedInput && (JSON.stringify(input) !== JSON.stringify(validatedInput) || resolvedFixes.length > 0)
  );

  const runValidation = async (isRevalidation = false) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    const previousReport = report;
    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, validationId: isRevalidation ? activeRecordId : null }),
      });
      const json = (await res.json()) as {
        data: { record: SavedValidationRecord | null; recordId: string | null; input: ProjectValidatorInput; report: ProjectValidationReport; revision: number } | null;
        error: string | null;
      };
      if (!res.ok || !json.data) {
        setErrorMsg(json.error ?? "Validation failed. Your previous report and edits were kept.");
        return;
      }

      const nextReport = json.data.report;
      setReport(nextReport);
      setValidatedInput(json.data.input);
      setInput(json.data.input);
      setResolvedFixes([]);
      setRevision(json.data.revision);
      setStatus(json.data.record?.status ?? "validated");
      setUpdatedAt(json.data.record?.updatedAt ?? new Date().toISOString());
      setViewMode("report");

      if (isRevalidation && previousReport) {
        setDiff(computeStructuredRevisionDiff(previousReport, nextReport));
        setIsHighlighted(true);
        window.setTimeout(() => setIsHighlighted(false), 1500);
      } else {
        setDiff(null);
      }

      if (json.data.recordId && json.data.record) {
        const rec = json.data.record;
        setActiveRecordId(rec.id);
        setHistory((prev) => [rec, ...prev.filter((r) => r.id !== rec.id)].slice(0, 12));
        if (!isRevalidation) {
          router.push(`/project-builder/validator/${encodeURIComponent(rec.id)}`);
        }
      }
    } catch {
      setErrorMsg("Network error while validating project. Your inputs and report are preserved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveReport = async () => {
    if (isSavingReport) return;
    if (!activeRecordId) {
      showToast("Saved in browser draft (run 0008_project_validator.sql to sync)");
      return;
    }
    setIsSavingReport(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/validate", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: activeRecordId, status: "saved" }),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMsg(json.error ?? "Failed to save report.");
        return;
      }
      setStatus("saved");
      setHistory((prev) => prev.map((r) => (r.id === activeRecordId ? { ...r, status: "saved" } : r)));
      showToast("Report saved");
    } catch {
      setErrorMsg("Network error while saving report. Please retry.");
    } finally {
      setIsSavingReport(false);
    }
  };

  return {
    nameRef, viewMode, input, report, revision, status, updatedAt, diff, resolvedFixes,
    hasDraftChanges, isHighlighted, activeRecordId, history, importableIdeas,
    isImportOpen, isSubmitting, isSavingReport, deletingId, errorMsg, toastMessage,
    setViewMode, setIsImportOpen,
    handleFieldChange: (field: keyof ProjectValidatorInput, value: string | string[]) =>
      setInput((prev) => ({ ...prev, [field]: value })),
    handleNewProject: () => {
      setInput(EMPTY_VALIDATOR_INPUT); setValidatedInput(null); setReport(null);
      setResolvedFixes([]); setDiff(null); setActiveRecordId(null); setViewMode("input"); setErrorMsg(null);
      try { window.localStorage.removeItem(draftKey(activeRecordId)); } catch { /* ignore */ }
      if (initRec) router.push("/project-builder/validator");
      else nameRef.current?.focus();
    },
    handleToggleFix, handleApplySingleFix, runValidation, handleSaveReport,
    handleDeleteRecord: async (id: string) => {
      setDeletingId(id);
      try {
        const res = await fetch(`/api/validate?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        if (res.ok) {
          setHistory((prev) => prev.filter((r) => r.id !== id));
          if (activeRecordId === id) router.push("/project-builder/validator");
        }
      } finally { setDeletingId(null); }
    },
    selectImportedIdea: (item: ImportableDiscoveryIdea) => {
      setInput(mapImportableToInput(item)); setValidatedInput(null); setReport(null);
      setResolvedFixes([]); setActiveRecordId(null); setViewMode("input"); setIsImportOpen(false); setErrorMsg(null);
      if (initRec) router.push("/project-builder/validator");
    },
    loadSavedRecord: (rec: SavedValidationRecord) => router.push(`/project-builder/validator/${encodeURIComponent(rec.id)}`),
    continueToBlueprint: () => {
      if (!report) return;
      handoffValidatedIdeaToBlueprint(input, report);
      router.push("/project-builder/technical-blueprint");
    },
  };
}
