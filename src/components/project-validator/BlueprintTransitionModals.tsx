"use client";

import * as React from "react";
import { NavigationLoader } from "@/components/ui/NavigationLoader";
import { BlueprintConfirmModal } from "./BlueprintConfirmModal";
import { UnsavedDraftPromptModal } from "./UnsavedDraftPromptModal";
import type { TransitionControls } from "./ValidationReportView";

interface BlueprintTransitionModalsProps {
  isConfirmOpen: boolean;
  criticalOpen: number;
  openFixCount: number;
  draftChangeCount: number;
  transition: TransitionControls;
  onCloseConfirm: () => void;
  onReviewFixes: () => void;
  onConfirmContinue: () => void;
}

export function BlueprintTransitionModals({
  isConfirmOpen,
  criticalOpen,
  openFixCount,
  draftChangeCount,
  transition,
  onReviewFixes,
  onConfirmContinue,
}: BlueprintTransitionModalsProps) {
  return (
    <>
      <BlueprintConfirmModal
        isOpen={isConfirmOpen}
        criticalFixCount={criticalOpen}
        openFixCount={openFixCount}
        onReviewFixes={onReviewFixes}
        onConfirmContinue={onConfirmContinue}
      />
      <UnsavedDraftPromptModal
        isOpen={transition.isUnsavedPromptOpen}
        changeCount={draftChangeCount}
        isBusy={transition.isTransitioning}
        onSaveAndContinue={() => void transition.executeTransition(true)}
        onContinueWithoutSaving={() => void transition.executeTransition(false)}
        onCancel={() => transition.setIsUnsavedPromptOpen(false)}
      />
      <NavigationLoader
        isOpen={transition.isLoaderOpen}
        title="Opening Technical Blueprint"
        stageText={transition.stageText}
        isSlow={transition.isSlow}
        errorMsg={transition.errorMsg}
        triggerRef={transition.triggerBtnRef}
        onCancel={transition.cancelTransition}
        onRetry={transition.retryTransition}
        onStay={transition.dismissError}
      />
    </>
  );
}
