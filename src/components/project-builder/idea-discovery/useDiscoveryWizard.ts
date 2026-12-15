"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DEFAULT_DISCOVERY_BRIEF,
  type IdeaDiscoveryBrief,
  isDiscoveryBriefReady,
  isStepOneValid,
  isStepTwoValid,
  normalizeDiscoveryBrief,
  type SavedDiscoveryIdeaRecord,
} from "@/lib/idea-discovery/types";
import type { DraftSaveStatus } from "./DiscoveryWizardHeader";

export const DISCOVERY_WIZARD_STORAGE_KEY = "hackprep_idea_discovery_wizard_v1";

export function useDiscoveryWizard(params: {
  initialStep: 1 | 2 | 3;
  initialBrief: IdeaDiscoveryBrief;
  initialSavedRecords: SavedDiscoveryIdeaRecord[];
  profileSkills: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = React.useState<"wizard" | "saved" | "history">(
    tabParam === "saved" ? "saved" : tabParam === "history" ? "history" : "wizard"
  );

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

  const handleReset = () => {
    const resetBrief = normalizeDiscoveryBrief({
      ...DEFAULT_DISCOVERY_BRIEF,
      teamSkills: params.profileSkills,
    });
    setBrief(resetBrief);
    setStep(1);
    setValidationError(null);
    try {
      window.sessionStorage.setItem(
        DISCOVERY_WIZARD_STORAGE_KEY,
        JSON.stringify({ step: 1, brief: resetBrief, pendingGenerate: false })
      );
      window.history.replaceState(null, "", "/project-builder/idea-generator?step=1");
    } catch {
      // Ignore.
    }
    void fetch("/api/idea-discovery/draft", { method: "DELETE" });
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

  const handleRenameSaved = async (id: string, customTitle: string): Promise<boolean> => {
    const res = await fetch("/api/idea-discovery/saved", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, customTitle }),
    });
    if (!res.ok) return false;
    setSavedRecords((cur) => cur.map((r) => (r.id === id ? { ...r, customTitle } : r)));
    return true;
  };

  const handleDeleteSaved = async (id: string): Promise<boolean> => {
    const res = await fetch(`/api/idea-discovery/saved?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) return false;
    setSavedRecords((cur) => cur.filter((r) => r.id !== id));
    return true;
  };

  return {
    activeTab,
    setActiveTab,
    step,
    brief,
    savedRecords,
    draftStatus,
    validationError,
    setValidationError,
    canReachStep2,
    canReachStep3,
    canGenerate,
    updateBrief,
    goStep,
    handleReset,
    handleGenerate,
    handleRenameSaved,
    handleDeleteSaved,
    retrySaveDraft: () => void saveDraftRemote(step, brief),
  };
}
