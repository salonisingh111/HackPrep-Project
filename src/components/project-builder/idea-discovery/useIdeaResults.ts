"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type {
  DiscoveryIdea,
  DiscoverySessionPayload,
  IdeaDiscoveryBrief,
  SavedDiscoveryIdeaRecord,
} from "@/lib/idea-discovery/types";
import { DISCOVERY_WIZARD_STORAGE_KEY } from "./IdeaDiscoveryWizardClient";

export const DISCOVERY_RESULTS_STORAGE_KEY = "hackprep_idea_discovery_results_v1";
export const VALIDATOR_HANDOFF_KEY = "hackprep_validator_idea_v1";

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
  const [savingTitle, setSavingTitle] = React.useState<string | null>(null);
  const [toastUndo, setToastUndo] = React.useState<{ id: string; title: string } | null>(null);
  const hasTriggeredRef = React.useRef(false);

  const runGenerate = React.useCallback(
    async (brief: IdeaDiscoveryBrief) => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/idea-discovery/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(brief),
        });
        const json = (await res.json()) as { data: DiscoverySessionPayload | null; error: string | null };
        if (!res.ok || !json.data) {
          setErrorMsg(json.error ?? "Unable to generate project ideas.");
          return;
        }
        setPayload(json.data);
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
      const draft = readStorage<{ brief?: IdeaDiscoveryBrief; pendingGenerate?: boolean }>(DISCOVERY_WIZARD_STORAGE_KEY);
      if (draft?.brief && draft.brief.domain.trim()) {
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
    setSavingTitle(idea.title);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/idea-discovery/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, requestId: payload?.requestId ?? null }),
      });
      const json = (await res.json()) as { data: { record?: SavedDiscoveryIdeaRecord } | null; error: string | null };
      if (!res.ok || !json.data?.record) {
        setErrorMsg(json.error ?? "Failed to save idea.");
        return;
      }
      setSavedRecords((cur) => [json.data!.record!, ...cur]);
      setToastUndo({ id: json.data.record.id, title: idea.title });
    } catch {
      setErrorMsg("Network error while saving idea.");
    } finally {
      setSavingTitle(null);
    }
  };

  const handleUndoSave = async () => {
    if (!toastUndo) return;
    const target = toastUndo;
    setToastUndo(null);
    setSavedRecords((cur) => cur.filter((r) => r.id !== target.id));
    await fetch(`/api/idea-discovery/saved?id=${encodeURIComponent(target.id)}`, { method: "DELETE" });
  };

  const sendToValidator = (idea: DiscoveryIdea) => {
    const savedMatch = savedRecords.find((r) => r.idea.title.toLowerCase() === idea.title.toLowerCase());
    writeStorage(VALIDATOR_HANDOFF_KEY, idea);
    router.push(savedMatch ? `/project-builder/validator?ideaId=${encodeURIComponent(savedMatch.id)}` : "/project-builder/validator");
  };

  return {
    payload,
    savedRecords,
    isLoading,
    errorMsg,
    savingTitle,
    toastUndo,
    dismissToast: () => setToastUndo(null),
    runGenerate,
    handleSave,
    handleUndoSave,
    sendToValidator,
  };
}
