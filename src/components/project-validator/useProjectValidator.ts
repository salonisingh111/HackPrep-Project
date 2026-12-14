"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { DiscoveryIdea, DiscoverySessionPayload } from "@/lib/idea-discovery/types";
import {
  handoffValidatedIdeaToBlueprint,
  mapDiscoveryIdeaToInput,
  mapImportableToInput,
  VALIDATOR_DRAFT_STORAGE_KEY,
} from "@/lib/project-validator/mappers";
import {
  EMPTY_VALIDATOR_INPUT,
  type ImportableDiscoveryIdea,
  type ProjectValidationReport,
  type ProjectValidatorInput,
  type SavedValidationRecord,
  type ValidationRevisionEntry,
  type ValidationStatus,
} from "@/lib/project-validator/types";
import {
  DISCOVERY_RESULTS_STORAGE_KEY,
  VALIDATOR_HANDOFF_KEY,
} from "@/components/project-builder/idea-discovery/useIdeaResults";

export function useProjectValidator(params: {
  initialInput: ProjectValidatorInput | null;
  serverImportableIdeas: ImportableDiscoveryIdea[];
  initialHistory: SavedValidationRecord[];
}) {
  const router = useRouter();
  const nameRef = React.useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = React.useState<"input" | "report">("input");
  const [input, setInput] = React.useState<ProjectValidatorInput>(
    params.initialInput ?? EMPTY_VALIDATOR_INPUT
  );
  const [report, setReport] = React.useState<ProjectValidationReport | null>(null);
  const [revision, setRevision] = React.useState(1);
  const [status, setStatus] = React.useState<ValidationStatus>("validated");
  const [revisions, setRevisions] = React.useState<ValidationRevisionEntry[]>([]);
  const [isPersisted, setIsPersisted] = React.useState(true);
  const [activeRecordId, setActiveRecordId] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<SavedValidationRecord[]>(params.initialHistory);
  const [importableIdeas, setImportableIdeas] = React.useState<ImportableDiscoveryIdea[]>(
    params.serverImportableIdeas
  );
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSavingReport, setIsSavingReport] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = React.useState<string | null>(null);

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

      if (params.initialInput) return;
      const handoffRaw = window.sessionStorage.getItem(VALIDATOR_HANDOFF_KEY);
      if (handoffRaw) {
        const idea = JSON.parse(handoffRaw) as DiscoveryIdea;
        if (idea?.title) {
          setInput(mapDiscoveryIdeaToInput(idea));
          return;
        }
      }
      const draftRaw = window.sessionStorage.getItem(VALIDATOR_DRAFT_STORAGE_KEY);
      if (draftRaw) {
        const draft = JSON.parse(draftRaw) as {
          input?: ProjectValidatorInput;
          report?: ProjectValidationReport | null;
        };
        if (draft.input) setInput(draft.input);
        if (draft.report) setReport(draft.report);
      }
    } catch {
      // Ignore storage errors.
    }
  }, [params.initialInput, params.serverImportableIdeas]);

  React.useEffect(() => {
    try {
      window.sessionStorage.setItem(VALIDATOR_DRAFT_STORAGE_KEY, JSON.stringify({ input, report }));
    } catch {
      // Ignore storage errors.
    }
  }, [input, report]);

  const handleFieldChange = (field: keyof ProjectValidatorInput, value: string | string[]) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const handleNewProject = () => {
    setInput(EMPTY_VALIDATOR_INPUT);
    setReport(null);
    setRevision(1);
    setStatus("validated");
    setRevisions([]);
    setActiveRecordId(null);
    setViewMode("input");
    setErrorMsg(null);
    setSaveFeedback(null);
    try {
      window.sessionStorage.removeItem(VALIDATOR_HANDOFF_KEY);
      window.sessionStorage.removeItem(VALIDATOR_DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    nameRef.current?.focus();
  };

  const runValidation = async (isRevalidation = false) => {
    setErrorMsg(null);
    setSaveFeedback(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          validationId: isRevalidation ? activeRecordId : null,
        }),
      });
      const json = (await res.json()) as {
        data: {
          record: SavedValidationRecord | null;
          recordId: string | null;
          isPersisted: boolean;
          input: ProjectValidatorInput;
          report: ProjectValidationReport;
          revision: number;
          revisions: ValidationRevisionEntry[];
        } | null;
        error: string | null;
      };
      if (!res.ok || !json.data) {
        setErrorMsg(json.error ?? "Validation failed. Please retry.");
        return;
      }

      setReport(json.data.report);
      setIsPersisted(json.data.isPersisted);
      setActiveRecordId(json.data.recordId);
      setRevision(json.data.revision);
      setStatus(json.data.record?.status ?? "validated");
      setRevisions(json.data.revisions ?? []);
      setViewMode("report");

      if (json.data.record) {
        const nextRec = json.data.record;
        setHistory((prev) => [nextRec, ...prev.filter((r) => r.id !== nextRec.id)].slice(0, 12));
      }
    } catch {
      setErrorMsg("Network error while validating project. Your inputs are safe — please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyFixes = (selectedFixes: string[]) => {
    const addendum = selectedFixes
      .filter((fix) => !input.proposedSolution.includes(fix))
      .map((fix) => `- ${fix}`)
      .join("\n");
    if (!addendum) return;
    setInput((prev) => ({
      ...prev,
      proposedSolution: `${prev.proposedSolution.trim()}\n\nPlanned adjustments:\n${addendum}`.slice(0, 2500),
    }));
  };

  const handleSaveReport = async () => {
    if (!activeRecordId) {
      setSaveFeedback("Report cached for this session. Run migration 0008_project_validator.sql to persist across logins.");
      return;
    }
    setIsSavingReport(true);
    setSaveFeedback(null);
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
      setSaveFeedback("Report saved to your account.");
    } catch {
      setErrorMsg("Network error while saving report.");
    } finally {
      setIsSavingReport(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/validate?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setHistory((prev) => prev.filter((r) => r.id !== id));
        if (activeRecordId === id) {
          setActiveRecordId(null);
          setReport(null);
          setViewMode("input");
        }
      }
    } finally {
      setDeletingId(null);
    }
  };

  return {
    nameRef,
    viewMode,
    input,
    report,
    revision,
    status,
    revisions,
    isPersisted,
    activeRecordId,
    history,
    importableIdeas,
    isImportOpen,
    isSubmitting,
    isSavingReport,
    deletingId,
    errorMsg,
    saveFeedback,
    setViewMode,
    setIsImportOpen,
    handleFieldChange,
    handleNewProject,
    runValidation,
    handleApplyFixes,
    handleSaveReport,
    handleDeleteRecord,
    selectImportedIdea: (item: ImportableDiscoveryIdea) => {
      setInput(mapImportableToInput(item));
      setReport(null);
      setActiveRecordId(null);
      setViewMode("input");
      setIsImportOpen(false);
      setErrorMsg(null);
      setSaveFeedback(null);
    },
    loadSavedRecord: (rec: SavedValidationRecord) => {
      setInput(rec.input);
      setReport(rec.report);
      setRevision(rec.revision);
      setStatus(rec.status);
      setRevisions(rec.revisions);
      setActiveRecordId(rec.id);
      setIsPersisted(true);
      setViewMode("report");
      setErrorMsg(null);
      setSaveFeedback(null);
    },
    continueToBlueprint: () => {
      if (!report) return;
      handoffValidatedIdeaToBlueprint(input, report);
      router.push("/project-builder/technical-blueprint");
    },
  };
}
