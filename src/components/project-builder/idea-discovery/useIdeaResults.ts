"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_DISCOVERY_BRIEF,
  type DiscoveryIdea,
  type DiscoveryRateLimitMeta,
  type DiscoverySessionPayload,
  type IdeaDiscoveryBrief,
  normalizeDiscoveryBrief,
  resolveEffectiveDomain,
  type SavedDiscoveryIdeaRecord,
} from "@/lib/idea-discovery/types";
import { emitNotificationsUpdated } from "@/lib/notifications/client";
import { mapDiscoveryIdeaToInput, VALIDATOR_IMPORT_STORAGE_KEY } from "@/lib/project-validator/mappers";
import { DISCOVERY_WIZARD_STORAGE_KEY } from "./IdeaDiscoveryWizardClient";

export const DISCOVERY_RESULTS_STORAGE_KEY = "hackprep_idea_discovery_results_v1";

function readStorage<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, val: unknown) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage errors.
  }
}

export function useIdeaResults(
  initialPayload: DiscoverySessionPayload | null,
  initialSavedRecords: SavedDiscoveryIdeaRecord[],
  shouldAutoGenerate: boolean
) {
  const router = useRouter();
  const [payload, setPayload] = React.useState<DiscoverySessionPayload | null>(initialPayload);
  const [savedRecords, setSavedRecords] = React.useState(initialSavedRecords);
  const [isLoading, setIsLoading] = React.useState(shouldAutoGenerate && !initialPayload);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = React.useState<string | null>(null);
  const [savingTitle, setSavingTitle] = React.useState<string | null>(null);
  const [busyCardTitle, setBusyCardTitle] = React.useState<string | null>(null);
  const [rateLimit, setRateLimit] = React.useState<DiscoveryRateLimitMeta | null>(
    initialPayload?.rateLimit ?? null
  );
  const [toastUndo, setToastUndo] = React.useState<{ id: string; title: string } | null>(null);
  const [failedSaveIdea, setFailedSaveIdea] = React.useState<DiscoveryIdea | null>(null);
  const [comparedTitles, setComparedTitles] = React.useState<string[]>([]);
  const hasTriggeredRef = React.useRef(false);
  const savingLockRef = React.useRef(new Set<string>());

  React.useEffect(() => {
    let isCancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/idea-discovery/compare");
        if (!res.ok) return;
        const json = (await res.json()) as {
          data?: { sourceType?: string; ideaIds?: string[] };
        };
        if (!isCancelled && json.data?.sourceType === "generated" && Array.isArray(json.data.ideaIds)) {
          setComparedTitles(json.data.ideaIds);
        }
      } catch {
        // Ignore offline restore.
      }
    })();
    return () => {
      isCancelled = true;
    };
  }, []);

  const runGenerate = React.useCallback(
    async (brief: IdeaDiscoveryBrief) => {
      setIsLoading(true);
      setErrorMsg(null);
      setInlineNotice(null);
      try {
        const res = await fetch("/api/idea-discovery/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(brief),
        });
        const rawText = await res.text();
        let json: {
          data: DiscoverySessionPayload | { rateLimit?: DiscoveryRateLimitMeta } | null;
          error: string | null;
        } = { data: null, error: null };
        try {
          json = JSON.parse(rawText) as typeof json;
        } catch {
          json = {
            data: null,
            error: `Server returned status ${res.status}. Please click Retry.`,
          };
        }
        if (json.data && "rateLimit" in json.data && json.data.rateLimit) {
          setRateLimit(json.data.rateLimit);
        }
        if (!res.ok || !json.data || !("ideas" in json.data)) {
          setErrorMsg(json.error ?? "Unable to generate project ideas.");
          return;
        }
        setPayload(json.data);
        if (json.data.persistenceWarning) {
          setInlineNotice(json.data.persistenceWarning);
        }
        writeStorage(DISCOVERY_RESULTS_STORAGE_KEY, json.data);
        writeStorage(DISCOVERY_WIZARD_STORAGE_KEY, { step: 3, brief, pendingGenerate: false });
        if (json.data.requestId) {
          router.replace(`/project-builder/idea-generator/results?requestId=${encodeURIComponent(json.data.requestId)}`);
        }
      } catch {
        setErrorMsg("Network error while contacting Gemini API. Click Retry to try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  React.useEffect(() => {
    if (initialPayload) {
      writeStorage(DISCOVERY_RESULTS_STORAGE_KEY, initialPayload);
      return;
    }
    if (shouldAutoGenerate && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      const draft = readStorage<{ brief?: IdeaDiscoveryBrief; pendingGenerate?: boolean }>(
        DISCOVERY_WIZARD_STORAGE_KEY
      );
      if (draft?.brief && resolveEffectiveDomain(draft.brief)) {
        setPayload({ requestId: null, brief: draft.brief, ideas: [] });
        if (draft.pendingGenerate) {
          void runGenerate(draft.brief);
          return;
        }
      }
      setIsLoading(false);
      return;
    }
    const cached = readStorage<DiscoverySessionPayload>(DISCOVERY_RESULTS_STORAGE_KEY);
    if (cached) setPayload(cached);
  }, [initialPayload, shouldAutoGenerate, runGenerate]);

  const handleSave = async (idea: DiscoveryIdea) => {
    const key = idea.title.trim().toLowerCase();
    if (savingLockRef.current.has(key)) return;
    savingLockRef.current.add(key);
    setSavingTitle(idea.title);
    setInlineNotice(null);
    setFailedSaveIdea(null);
    try {
      const domain = payload?.brief ? resolveEffectiveDomain(payload.brief) : idea.domain ?? "";
      const res = await fetch("/api/idea-discovery/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          requestId: payload?.requestId ?? null,
          generatedIdeaId: idea.generatedIdeaId ?? null,
          teamSize: payload?.brief?.teamSize ?? "",
          domain,
        }),
      });
      const json = (await res.json()) as {
        data: { alreadySaved?: boolean; record?: SavedDiscoveryIdeaRecord } | null;
        error: string | null;
      };
      if (!res.ok || !json.data?.record) {
        setFailedSaveIdea(idea);
        setInlineNotice(json.error ?? "Failed to save idea.");
        return;
      }
      const savedRec = json.data.record;
      setSavedRecords((cur) => [savedRec, ...cur.filter((r) => r.id !== savedRec.id)]);
      if (!json.data.alreadySaved) {
        setToastUndo({ id: savedRec.id, title: idea.title });
        emitNotificationsUpdated();
      }
    } catch {
      setFailedSaveIdea(idea);
      setInlineNotice("Network error while saving idea.");
    } finally {
      savingLockRef.current.delete(key);
      setSavingTitle(null);
    }
  };

  const handleUndoSave = async () => {
    if (!toastUndo) return;
    const target = toastUndo;
    setToastUndo(null);
    const prev = savedRecords;
    setSavedRecords((cur) => cur.filter((r) => r.id !== target.id));
    try {
      const res = await fetch(`/api/idea-discovery/saved?id=${encodeURIComponent(target.id)}`, { method: "DELETE" });
      if (!res.ok) {
        setSavedRecords(prev);
        setInlineNotice("Could not undo save in Supabase. Please retry.");
      } else {
        emitNotificationsUpdated();
      }
    } catch {
      setSavedRecords(prev);
      setInlineNotice("Network error while undoing save.");
    }
  };

  const handleToggleSave = async (idea: DiscoveryIdea) => {
    const existing = savedRecords.find((r) => r.idea.title.toLowerCase() === idea.title.trim().toLowerCase());
    if (!existing) {
      await handleSave(idea);
      return;
    }
    const key = idea.title.trim().toLowerCase();
    if (savingLockRef.current.has(key)) return;
    savingLockRef.current.add(key);
    setSavingTitle(idea.title);
    setInlineNotice(null);
    const prev = savedRecords;
    setSavedRecords((cur) => cur.filter((r) => r.id !== existing.id));
    if (toastUndo?.id === existing.id) setToastUndo(null);
    try {
      const res = await fetch(`/api/idea-discovery/saved?id=${encodeURIComponent(existing.id)}`, { method: "DELETE" });
      if (!res.ok) {
        setSavedRecords(prev);
        setInlineNotice("Unable to remove saved idea. Please retry.");
      } else {
        emitNotificationsUpdated();
      }
    } catch {
      setSavedRecords(prev);
      setInlineNotice("Network error while unsaving idea.");
    } finally {
      savingLockRef.current.delete(key);
      setSavingTitle(null);
    }
  };

  const handleSingleIdeaAction = async (mode: "more_like_this" | "replace", targetIdea: DiscoveryIdea) => {
    const storedWizard = readStorage<{ brief?: IdeaDiscoveryBrief }>(DISCOVERY_WIZARD_STORAGE_KEY);
    const activeBrief =
      payload?.brief ??
      storedWizard?.brief ??
      normalizeDiscoveryBrief({
        ...DEFAULT_DISCOVERY_BRIEF,
        domain: targetIdea.domain || "Open Innovation",
        difficulty: targetIdea.difficulty,
        availableTime: targetIdea.estimatedTime || "2 Weeks",
      });
    setBusyCardTitle(targetIdea.title);
    setInlineNotice(null);
    try {
      const res = await fetch("/api/idea-discovery/single", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          requestId: payload?.requestId ?? null,
          brief: activeBrief,
          targetIdea,
          currentIdeas: payload?.ideas ?? [],
        }),
      });
      const json = (await res.json()) as {
        data: { idea?: DiscoveryIdea; rateLimit?: DiscoveryRateLimitMeta } | null;
        error: string | null;
      };
      if (json.data?.rateLimit) setRateLimit(json.data.rateLimit);
      if (!res.ok || !json.data?.idea) {
        setInlineNotice(json.error ?? "Unable to update idea card right now.");
        return;
      }
      const nextIdea = json.data.idea;
      setPayload((cur) => {
        if (!cur) return cur;
        const nextIdeas =
          mode === "more_like_this"
            ? [...cur.ideas, nextIdea]
            : cur.ideas.map((item) => (item.title === targetIdea.title ? nextIdea : item));
        const updated = { ...cur, ideas: nextIdeas };
        writeStorage(DISCOVERY_RESULTS_STORAGE_KEY, updated);
        return updated;
      });
    } catch {
      setInlineNotice("Network error while updating idea card.");
    } finally {
      setBusyCardTitle(null);
    }
  };

  const sendToValidator = (idea: DiscoveryIdea) => {
    const savedMatch = savedRecords.find((r) => r.idea.title.toLowerCase() === idea.title.toLowerCase());
    const brief = payload?.brief;
    const mappedInput = mapDiscoveryIdeaToInput(
      idea,
      savedMatch?.id ?? null,
      brief,
      savedMatch?.projectId ?? idea.projectId ?? null
    );
    writeStorage(VALIDATOR_IMPORT_STORAGE_KEY, mappedInput);
    router.push(savedMatch ? `/project-builder/validator?ideaId=${encodeURIComponent(savedMatch.id)}` : "/project-builder/validator");
  };

  const createWorkspace = async (idea: DiscoveryIdea) => {
    const savedMatch = savedRecords.find((r) => r.idea.title.toLowerCase() === idea.title.toLowerCase());
    setInlineNotice(null);
    try {
      const res = await fetch("/api/workspace/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: savedMatch?.projectId ?? idea.projectId ?? null,
          savedIdeaId: savedMatch?.id ?? null,
          title: idea.title,
          ideaSummary: `${idea.concept}\n\nProblem: ${idea.problem}\nSolution: ${idea.solution}`,
        }),
      });
      const json = (await res.json()) as { data: { projectId?: string } | null; error: string | null };
      if (!res.ok || !json.data?.projectId) {
        setInlineNotice(json.error ?? "Unable to create workspace project.");
        return;
      }
      router.push(`/project-workspace?projectId=${encodeURIComponent(json.data.projectId)}`);
    } catch {
      setInlineNotice("Network error while creating workspace.");
    }
  };

  const persistCompareSelection = (titles: string[]) => {
    const selectedIdeas = (payload?.ideas ?? []).filter((i) => titles.includes(i.title));
    if (titles.length === 0) {
      void fetch("/api/idea-discovery/compare", { method: "DELETE" });
      return;
    }
    void fetch("/api/idea-discovery/compare", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceType: "generated",
        ideaIds: titles,
        ideasSnapshot: selectedIdeas,
      }),
    });
  };

  const toggleCompare = (title: string) => {
    const next = comparedTitles.includes(title)
      ? comparedTitles.filter((t) => t !== title)
      : [...comparedTitles.slice(-2), title];
    setComparedTitles(next);
    persistCompareSelection(next);
  };

  const clearCompare = () => {
    setComparedTitles([]);
    persistCompareSelection([]);
  };

  return {
    payload,
    savedRecords,
    isLoading,
    errorMsg,
    inlineNotice,
    savingTitle,
    busyCardTitle,
    rateLimit,
    toastUndo,
    failedSaveIdea,
    comparedTitles,
    toggleCompare,
    clearCompare,
    dismissToast: () => setToastUndo(null),
    dismissNotice: () => { setInlineNotice(null); setFailedSaveIdea(null); },
    runGenerate,
    handleSave,
    handleToggleSave,
    handleUndoSave,
    handleSingleIdeaAction,
    sendToValidator,
    createWorkspace,
  };
}
