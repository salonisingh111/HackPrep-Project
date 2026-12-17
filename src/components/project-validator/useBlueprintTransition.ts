"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { handoffValidatedIdeaToBlueprint } from "@/lib/project-validator/mappers";
import type { ProjectValidationReport, ProjectValidatorInput } from "@/lib/project-validator/types";

export type BlueprintTransitionPhase = "idle" | "saving" | "preparing" | "navigating";

const STAGE_TEXT: Record<Exclude<BlueprintTransitionPhase, "idle">, string> = {
  saving: "Saving your validation",
  preparing: "Preparing your project details",
  navigating: "Opening Technical Blueprint",
};

interface UseBlueprintTransitionArgs {
  activeRecordId: string | null;
  revision: number;
  input: ProjectValidatorInput;
  report: ProjectValidationReport | null;
  resolvedFixes: string[];
  draftChangeCount: number;
  onPersistedValidation?: (updatedAt: string) => void;
}

export function useBlueprintTransition({
  activeRecordId,
  revision,
  input,
  report,
  resolvedFixes,
  draftChangeCount,
  onPersistedValidation,
}: UseBlueprintTransitionArgs) {
  const router = useRouter();
  const pathname = usePathname();
  const triggerBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const inFlightRef = React.useRef(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const slowTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastModeRef = React.useRef<{ shouldSaveDraft: boolean }>({ shouldSaveDraft: true });

  const [phase, setPhase] = React.useState<BlueprintTransitionPhase>("idle");
  const [isSlow, setIsSlow] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isUnsavedPromptOpen, setIsUnsavedPromptOpen] = React.useState(false);

  const clearTimers = React.useCallback(() => {
    if (slowTimerRef.current) { clearTimeout(slowTimerRef.current); slowTimerRef.current = null; }
    if (timeoutTimerRef.current) { clearTimeout(timeoutTimerRef.current); timeoutTimerRef.current = null; }
  }, []);

  const resetAll = React.useCallback(() => {
    clearTimers();
    abortRef.current = null;
    inFlightRef.current = false;
    setPhase("idle");
    setIsSlow(false);
    setErrorMsg(null);
    setIsUnsavedPromptOpen(false);
  }, [clearTimers]);

  // Clear loader unconditionally when route changes or component unmounts
  React.useEffect(() => {
    if (pathname.startsWith("/project-builder/blueprint")) {
      resetAll();
    }
  }, [pathname, resetAll]);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort("unmount");
      resetAll();
    };
  }, [resetAll]);

  const executeTransition = React.useCallback(async (shouldSaveDraft: boolean) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    lastModeRef.current = { shouldSaveDraft };
    setIsUnsavedPromptOpen(false);
    setErrorMsg(null);
    setIsSlow(false);

    const controller = new AbortController();
    abortRef.current = controller;

    slowTimerRef.current = setTimeout(() => {
      if (inFlightRef.current) setIsSlow(true);
    }, 8_000);

    timeoutTimerRef.current = setTimeout(() => {
      if (inFlightRef.current) {
        controller.abort("timeout");
      }
    }, 15_000);

    let navigated = false;
    try {
      setPhase("saving");
      if (activeRecordId) {
        const res = await fetch("/api/validate", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            validationId: activeRecordId,
            status: "saved",
            draftInput: shouldSaveDraft && draftChangeCount > 0 ? input : null,
            resolvedFixes,
          }),
        });
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(json.error ?? "Unable to save validation before continuing.");
        }
        const json = (await res.json().catch(() => ({}))) as { data?: { updatedAt?: string } };
        if (json.data?.updatedAt) onPersistedValidation?.(json.data.updatedAt);
      }

      setPhase("preparing");
      handoffValidatedIdeaToBlueprint(input, activeRecordId, {
        revision,
        mvpScope: report?.verdict.recommended_mvp_summary || report?.features.mvp_summary || "",
        feasibilityNotes: report?.feasibility
          .filter((f) => f.status !== "workable")
          .map((f) => `${f.factor.replace("_", " ")}: ${f.explanation}`) ?? [],
        risks: report?.risks.slice(0, 4).map((r) => `${r.title} (${r.mitigation})`) ?? [],
      });

      const targetUrl = activeRecordId
        ? `/project-builder/blueprint/new?from=${encodeURIComponent(activeRecordId)}`
        : "/project-builder/blueprint/new";

      const probe = await fetch("/api/blueprint?probe=1", {
        method: "GET",
        signal: controller.signal,
      });
      if (probe.status === 404) {
        throw new Error("Technical Blueprint route is unavailable right now.");
      }
      if (probe.status === 401) {
        throw new Error("Your session expired. Sign in again to open Technical Blueprint.");
      }
      if (probe.status >= 500) {
        throw new Error("Technical Blueprint service is temporarily unavailable. Please retry.");
      }

      router.prefetch(targetUrl);
      setPhase("navigating");
      navigated = true;
      router.push(targetUrl);
    } catch (err) {
      clearTimers();
      inFlightRef.current = false;
      setPhase("idle");
      setIsSlow(false);

      const reason = controller.signal.reason;
      if (reason === "user_cancelled" || reason === "unmount") {
        setErrorMsg(null);
      } else if (reason === "timeout") {
        setErrorMsg("Opening Technical Blueprint timed out after 15 seconds. Your report details are saved cleanly.");
      } else if (err instanceof TypeError) {
        setErrorMsg("Network connection failed. Check your connection and click Retry.");
      } else {
        setErrorMsg(err instanceof Error ? err.message : "Could not open Technical Blueprint. Please try again.");
      }
    } finally {
      clearTimers();
      if (!navigated) {
        inFlightRef.current = false;
        setPhase("idle");
      } else {
        // Fallback safety net if client navigation settles on same route
        setTimeout(() => {
          inFlightRef.current = false;
          setPhase("idle");
          setIsSlow(false);
        }, 4_500);
      }
    }
  }, [activeRecordId, clearTimers, draftChangeCount, input, onPersistedValidation, report, resolvedFixes, revision, router]);

  const requestContinue = React.useCallback(() => {
    if (inFlightRef.current) return;
    if (draftChangeCount > 0) {
      setIsUnsavedPromptOpen(true);
      return;
    }
    void executeTransition(true);
  }, [draftChangeCount, executeTransition]);

  const cancelTransition = React.useCallback(() => {
    abortRef.current?.abort("user_cancelled");
    resetAll();
  }, [resetAll]);

  return {
    triggerBtnRef,
    isLoaderOpen: phase !== "idle" || errorMsg !== null,
    isTransitioning: phase !== "idle",
    stageText: phase === "idle" ? "" : STAGE_TEXT[phase],
    isSlow,
    errorMsg,
    isUnsavedPromptOpen,
    setIsUnsavedPromptOpen,
    requestContinue,
    executeTransition,
    cancelTransition,
    retryTransition: () => void executeTransition(lastModeRef.current.shouldSaveDraft),
    dismissError: resetAll,
  };
}
