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
  const [input, setInput] = React.useState<ProjectValidatorInput>(
    params.initialInput ?? EMPTY_VALIDATOR_INPUT
  );
  const [report, setReport] = React.useState<ProjectValidationReport | null>(null);
  const [isPersisted, setIsPersisted] = React.useState(true);
  const [activeRecordId, setActiveRecordId] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<SavedValidationRecord[]>(params.initialHistory);
  const [importableIdeas, setImportableIdeas] = React.useState<ImportableDiscoveryIdea[]>(
    params.serverImportableIdeas
  );
  const [isImportOpen, setIsImportOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isCreatingWorkspace, setIsCreatingWorkspace] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = React.useState<string | null>(null);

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
              projectDomain: parsed.brief?.domain ?? "",
              targetUsers: idea.targetUsers.join(", "),
              problemStatement: idea.problem,
              proposedSolution: idea.solution,
              teamSize: parsed.brief?.teamSize ?? "",
              developmentTime: parsed.brief?.availableTime ?? idea.scope,
              preferredStack: idea.techStack.join(", "),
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

  const handleFieldChange = (field: keyof ProjectValidatorInput, value: string) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const handleNewProject = () => {
    setInput(EMPTY_VALIDATOR_INPUT);
    setReport(null);
    setActiveRecordId(null);
    setErrorMsg(null);
    setWorkspaceError(null);
    try {
      window.sessionStorage.removeItem(VALIDATOR_HANDOFF_KEY);
      window.sessionStorage.removeItem(VALIDATOR_DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    nameRef.current?.focus();
  };

  const runValidation = async () => {
    setErrorMsg(null);
    setWorkspaceError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/project-validator/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await res.json()) as {
        data: {
          recordId: string | null;
          isPersisted: boolean;
          input: ProjectValidatorInput;
          report: ProjectValidationReport;
          createdAt: string;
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
      if (json.data.recordId) {
        const nextRecord: SavedValidationRecord = {
          id: json.data.recordId,
          sourceIdeaId: json.data.input.sourceIdeaId,
          projectName: json.data.input.projectName,
          projectDomain: json.data.input.projectDomain,
          input: json.data.input,
          report: json.data.report,
          createdAt: json.data.createdAt,
        };
        setHistory((prev) => [nextRecord, ...prev.filter((r) => r.id !== nextRecord.id)].slice(0, 12));
      }
    } catch {
      setErrorMsg("Network error while validating project. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/project-validator/history?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setHistory((prev) => prev.filter((r) => r.id !== id));
        if (activeRecordId === id) setActiveRecordId(null);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreateWorkspace = async () => {
    setWorkspaceError(null);
    setIsCreatingWorkspace(true);
    try {
      const res = await fetch("/api/workspace/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: input.projectName, ideaSummary: input.proposedSolution }),
      });
      const json = (await res.json()) as { data: { projectId?: string } | null; error: string | null };
      if (!res.ok || !json.data?.projectId) {
        setWorkspaceError(json.error ?? "Unable to create workspace.");
        return;
      }
      router.push(`/project-workspace?projectId=${encodeURIComponent(json.data.projectId)}`);
    } catch {
      setWorkspaceError("Network error while creating workspace.");
    } finally {
      setIsCreatingWorkspace(false);
    }
  };

  return {
    nameRef,
    input,
    report,
    isPersisted,
    activeRecordId,
    history,
    importableIdeas,
    isImportOpen,
    isSubmitting,
    isCreatingWorkspace,
    deletingId,
    errorMsg,
    workspaceError,
    setIsImportOpen,
    handleFieldChange,
    handleNewProject,
    runValidation,
    handleDeleteRecord,
    handleCreateWorkspace,
    selectImportedIdea: (item: ImportableDiscoveryIdea) => {
      setInput(mapImportableToInput(item));
      setReport(null);
      setActiveRecordId(null);
      setIsImportOpen(false);
      setErrorMsg(null);
    },
    loadSavedRecord: (rec: SavedValidationRecord) => {
      setInput(rec.input);
      setReport(rec.report);
      setActiveRecordId(rec.id);
      setIsPersisted(true);
      setErrorMsg(null);
    },
    continueToBlueprint: () => {
      if (!report) return;
      handoffValidatedIdeaToBlueprint(input, report);
      router.push("/project-builder/technical-blueprint");
    },
  };
}
