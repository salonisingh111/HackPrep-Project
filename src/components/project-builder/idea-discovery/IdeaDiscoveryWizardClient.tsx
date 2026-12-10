"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DEFAULT_DISCOVERY_BRIEF,
  isDiscoveryBriefReady,
  type IdeaDiscoveryBrief,
  type SavedDiscoveryIdeaRecord,
} from "@/lib/idea-discovery/types";
import { DiscoveryPageBackdrop } from "./DiscoveryPageBackdrop";
import { DiscoveryStepper } from "./DiscoveryStepper";
import { DiscoveryWizardHeader } from "./DiscoveryWizardHeader";
import { SavedDiscoveryIdeasView } from "./SavedDiscoveryIdeasView";
import { WizardStepDomain } from "./WizardStepDomain";
import { WizardStepRules } from "./WizardStepRules";
import { WizardStepTeam } from "./WizardStepTeam";

export const DISCOVERY_WIZARD_STORAGE_KEY = "hackprep_idea_discovery_wizard_v1";

interface IdeaDiscoveryWizardClientProps {
  initialBrief: IdeaDiscoveryBrief;
  initialSavedRecords: SavedDiscoveryIdeaRecord[];
}

export function IdeaDiscoveryWizardClient({
  initialBrief,
  initialSavedRecords,
}: IdeaDiscoveryWizardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = React.useState<"wizard" | "saved">(
    searchParams.get("tab") === "saved" ? "saved" : "wizard"
  );
  const urlStep = Number(searchParams.get("step"));
  const [step, setStep] = React.useState<1 | 2 | 3>(
    initialBrief.domain.trim() && (urlStep === 2 || urlStep === 3) ? urlStep : 1
  );
  const [brief, setBrief] = React.useState<IdeaDiscoveryBrief>(initialBrief);
  const [savedRecords, setSavedRecords] = React.useState(initialSavedRecords);
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const canGenerate = isDiscoveryBriefReady(brief);

  React.useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DISCOVERY_WIZARD_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { step?: number; brief?: Partial<IdeaDiscoveryBrief> };
      const merged = parsed.brief ? { ...initialBrief, ...parsed.brief } : initialBrief;
      if (parsed.brief) setBrief(merged);
      if (!searchParams.get("step") && merged.domain.trim() && (parsed.step === 2 || parsed.step === 3)) {
        setStep(parsed.step);
      }
    } catch {
      // Ignore storage errors.
    }
  }, [searchParams, initialBrief]);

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
    },
    []
  );

  const updateBrief = (patch: Partial<IdeaDiscoveryBrief>) => {
    const next = { ...brief, ...patch };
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
    setBrief(DEFAULT_DISCOVERY_BRIEF);
    setStep(1);
    setValidationError(null);
    persistDraft(1, DEFAULT_DISCOVERY_BRIEF);
  };

  const handleGenerate = () => {
    if (!canGenerate) {
      if (!brief.domain.trim()) {
        setStep(1);
        setValidationError("Please select a project domain before generating ideas.");
      }
      return;
    }
    persistDraft(3, brief, true);
    router.push("/project-builder/idea-generator/results?mode=generate");
  };

  const handleDeleteSaved = async (id: string) => {
    const prev = savedRecords;
    setSavedRecords((cur) => cur.filter((r) => r.id !== id));
    const res = await fetch(`/api/idea-discovery/saved?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) setSavedRecords(prev);
  };

  return (
    <div className="relative mx-auto max-w-[1180px] space-y-6">
      <DiscoveryPageBackdrop />
      <div className="relative z-10 space-y-6">
        <DiscoveryWizardHeader activeTab={activeTab} savedCount={savedRecords.length} onSelectTab={setActiveTab} onReset={handleReset} />
        {activeTab === "saved" ? (
          <SavedDiscoveryIdeasView records={savedRecords} onDelete={handleDeleteSaved} onStartDiscovery={() => setActiveTab("wizard")} />
        ) : (
          <div className="space-y-6">
            <DiscoveryStepper currentStep={step} onStepSelect={goStep} />
            <section className="mx-auto w-full max-w-[700px] rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
              {step === 1 && (
                <WizardStepDomain
                  brief={brief}
                  validationError={validationError}
                  onChange={updateBrief}
                  onNext={() => {
                    if (!brief.domain.trim()) {
                      setValidationError("Please select a project domain before continuing.");
                      return;
                    }
                    goStep(2);
                  }}
                />
              )}
              {step === 2 && <WizardStepTeam brief={brief} onChange={updateBrief} onBack={() => goStep(1)} onNext={() => goStep(3)} />}
              {step === 3 && <WizardStepRules brief={brief} canGenerate={canGenerate} onChange={updateBrief} onBack={() => goStep(2)} onGenerate={handleGenerate} />}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
