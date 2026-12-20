"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DEFAULT_DISCOVERY_BRIEF,
  type DiscoveryHistoryItem,
  type IdeaDiscoveryBrief,
  isDiscoveryBriefReady,
  isStepOneValid,
  isStepTwoValid,
  normalizeDiscoveryBrief,
  type SavedDiscoveryIdeaRecord,
} from "@/lib/idea-discovery/types";
import type { DraftSaveStatus } from "./DiscoveryWizardHeader";
import { emitNotificationsUpdated } from "@/lib/notifications/client";

export const DISCOVERY_WIZARD_STORAGE_KEY = "hackprep_idea_discovery_wizard_v1";

export function useDiscoveryWizard(params: {
  initialStep: 1 | 2 | 3;
  initialBrief: IdeaDiscoveryBrief;
  initialSavedRecords: SavedDiscoveryIdeaRecord[];
  initialHistory: DiscoveryHistoryItem[];
  profileSkills: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = React.useState<"wizard" | "saved" | "history">(
    tabParam === "saved" ? "saved" : tabParam === "history" ? "history" : "wizard"
  );

  React.useEffect(() => {
    if (tabParam === "saved" || tabParam === "history" || tabParam === "wizard") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  React.useEffect(() => {
    setSavedRecords(params.initialSavedRecords);
  }, [params.initialSavedRecords]);

  const reloadSavedIdeas = React.useCallback(async () => {
    setIsLoadingSaved(true);
    setSavedLoadError(null);
    try {
      const res = await fetch("/api/idea-discovery/saved");
      const json = (await res.json().catch(() => ({}))) as {
        data?: { records?: SavedDiscoveryIdeaRecord[]; missingTables?: string[]; error?: string };
        error?: string | null;
      };
      if (!res.ok) {
        setSavedLoadError(json.error ?? "Unable to load saved ideas from Supabase.");
        return;
      }
      if (json.data?.missingTables && json.data.missingTables.length > 0) {
        setSavedLoadError(`Supabase table missing (${json.data.missingTables.join(", ")}). Run supabase/FULL_SETUP_SQL_EDITOR.sql.`);
        return;
      }
      if (json.data?.error) {
        setSavedLoadError(json.data.error);
        return;
      }
      if (Array.isArray(json.data?.records)) {
        setSavedRecords(json.data.records);
      }
    } catch {
      setSavedLoadError("Network error while fetching saved ideas from Supabase.");
    } finally {
      setIsLoadingSaved(false);
    }
  }, []);

  React.useEffect(() => {
    if (activeTab !== "saved") return;
    void reloadSavedIdeas();
  }, [activeTab, reloadSavedIdeas]);

  const urlStep = Number(searchParams.get("step"));
  const [step, setStep] = React.useState<1 | 2 | 3>(
    urlStep === 2 && isStepOneValid(params.initialBrief)
      ? 2
      : urlStep === 3 && isStepOneValid(params.initialBrief) && isStepTwoValid(params.initialBrief)
        ? 3
        : params.initialStep
  );
  const [brief, setBrief] = React.useState<IdeaDiscoveryBrief>(() =>
    normalizeDiscoveryBrief(params.initialBrief)
  );
  const [savedRecords, setSavedRecords] = React.useState(params.initialSavedRecords);
  const [historyItems, setHistoryItems] = React.useState(params.initialHistory);
  const [isLoadingSaved, setIsLoadingSaved] = React.useState(false);
  const [savedLoadError, setSavedLoadError] = React.useState<string | null>(null);
  const [isResetDialogOpen, setIsResetDialogOpen] = React.useState(false);
  const [isResetting, setIsResetting] = React.useState(false);
  const [draftStatus, setDraftStatus] = React.useState<DraftSaveStatus>("idle");
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const debounceRef = React.useRef<number | null>(null);

  const canReachStep2 = isStepOneValid(brief);
  const canReachStep3 = canReachStep2 && isStepTwoValid(brief);
  const canGenerate = isDiscoveryBriefReady(brief);

  const saveDraftRemote = React.useCallback(async (nextStep: 1 | 2 | 3, nextBrief: IdeaDiscoveryBrief) => {
    setDraftStatus("saving");
    try {
      const res = await fetch("/api/idea-discovery/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: nextStep, brief: nextBrief }),
      });
      setDraftStatus(res.ok ? "saved" : "error");
    } catch {
      setDraftStatus("error");
    }
  }, []);

  const persistDraft = React.useCallback(
    (nextStep: 1 | 2 | 3, nextBrief: IdeaDiscoveryBrief, pendingGenerate = false) => {
      try {
        window.sessionStorage.setItem(
          DISCOVERY_WIZARD_STORAGE_KEY,
          JSON.stringify({ step: nextStep, brief: nextBrief, pendingGenerate })
        );
        window.history.replaceState(null, "", `/project-builder/idea-generator?step=${nextStep}`);
      } catch {
        // Ignore storage errors.
      }
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => void saveDraftRemote(nextStep, nextBrief), 600);
    },
    [saveDraftRemote]
  );

  React.useEffect(() => () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
  }, []);

  const updateBrief = (patch: Partial<IdeaDiscoveryBrief>) => {
    const next = normalizeDiscoveryBrief({ ...brief, ...patch });
    setBrief(next);
    setValidationError(null);
    persistDraft(step, next);
  };

  const goStep = (nextStep: 1 | 2 | 3) => {
    setStep(nextStep);
    setValidationError(null);
    persistDraft(nextStep, brief);
  };

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/idea-discovery/draft", { method: "DELETE" });
      const json = (await res.json()) as { error?: string | null };
      if (!res.ok) {
        setDraftStatus("error");
        setValidationError(json.error ?? "Unable to clear saved draft in Supabase.");
        setIsResetting(false);
        setIsResetDialogOpen(false);
        return;
      }
    } catch {
      setDraftStatus("error");
      setValidationError("Network error while clearing saved draft in Supabase.");
      setIsResetting(false);
      setIsResetDialogOpen(false);
      return;
    }

    const resetBrief = normalizeDiscoveryBrief({
      ...DEFAULT_DISCOVERY_BRIEF,
      teamSkills: params.profileSkills,
    });
    setBrief(resetBrief);
    setStep(1);
    setValidationError(null);
    setIsResetDialogOpen(false);
    setIsResetting(false);
    try {
      window.sessionStorage.setItem(
        DISCOVERY_WIZARD_STORAGE_KEY,
        JSON.stringify({ step: 1, brief: resetBrief, pendingGenerate: false })
      );
      window.history.replaceState(null, "", "/project-builder/idea-generator?step=1");
    } catch {
      // Ignore.
    }
    setDraftStatus("idle");
  };

  const handleGenerate = () => {
    if (!canGenerate) {
      if (!isStepOneValid(brief)) {
        setStep(1);
        setValidationError("Please complete Project Domain and Purpose before generating.");
      } else if (!isStepTwoValid(brief)) {
        setStep(2);
        setValidationError("Please specify a valid Development Time and Team Size.");
      }
      return;
    }
    try {
      window.sessionStorage.setItem(
        DISCOVERY_WIZARD_STORAGE_KEY,
        JSON.stringify({ step: 3, brief, pendingGenerate: true })
      );
    } catch {
      // Ignore.
    }
    router.push("/project-builder/idea-generator/results?mode=generate");
  };

  const handleRenameSaved = async (
    id: string,
    customTitle: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/idea-discovery/saved", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, customTitle }),
      });
      const json = (await res.json()) as { error?: string | null };
      if (!res.ok) return { ok: false, error: json.error ?? "Unable to rename saved idea." };
      setSavedRecords((cur) => cur.map((r) => (r.id === id ? { ...r, customTitle } : r)));
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while renaming saved idea." };
    }
  };

  const handleDeleteSaved = async (id: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/idea-discovery/saved?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string | null };
      if (!res.ok) return { ok: false, error: json.error ?? "Unable to delete saved idea." };
      setSavedRecords((cur) => cur.filter((r) => r.id !== id));
      emitNotificationsUpdated();
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while deleting saved idea." };
    }
  };

  const handleDeleteHistory = async (
    requestId: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(
        `/api/idea-discovery/history?requestId=${encodeURIComponent(requestId)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { error?: string | null };
      if (!res.ok) return { ok: false, error: json.error ?? "Unable to delete history item." };
      setHistoryItems((cur) => cur.filter((item) => item.requestId !== requestId));
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while deleting history item." };
    }
  };

  return {
    activeTab,
    setActiveTab,
    step,
    brief,
    savedRecords,
    isLoadingSaved,
    savedLoadError,
    reloadSavedIdeas,
    historyItems,
    draftStatus,
    validationError,
    setValidationError,
    canReachStep2,
    canReachStep3,
    canGenerate,
    isResetDialogOpen,
    setIsResetDialogOpen,
    isResetting,
    updateBrief,
    goStep,
    handleConfirmReset,
    handleGenerate,
    handleRenameSaved,
    handleDeleteSaved,
    handleDeleteHistory,
    retrySaveDraft: () => void saveDraftRemote(step, brief),
  };
}
