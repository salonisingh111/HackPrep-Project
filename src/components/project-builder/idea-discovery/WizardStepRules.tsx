"use client";

import { ArrowLeft, Sparkles } from "lucide-react";
import { DISCOVERY_IDEA_COUNTS, type IdeaDiscoveryBrief } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface WizardStepRulesProps {
  brief: IdeaDiscoveryBrief;
  canGenerate: boolean;
  onChange: (patch: Partial<IdeaDiscoveryBrief>) => void;
  onBack: () => void;
  onGenerate: () => void;
}

export function WizardStepRules({
  brief,
  canGenerate,
  onChange,
  onBack,
  onGenerate,
}: WizardStepRulesProps) {
  const briefSummary = [
    brief.domain || "General",
    brief.difficulty,
    brief.availableTime,
    brief.teamSize,
    brief.preferredTechnologies.join(", "),
  ].join(" · ");

  return (
    <div className="hp-fade-up space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-main">Any rules to follow?</h2>
        <p className="text-sm text-text-secondary">
          Add optional constraints and pick how many distinct project ideas to generate.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="discovery-rules" className="text-sm font-semibold text-text-main">
          Additional Requirements (optional)
        </Label>
        <Input
          id="discovery-rules"
          type="text"
          value={brief.additionalRequirements}
          onChange={(e) => onChange({ additionalRequirements: e.target.value })}
          placeholder="Must use AI, low budget, no paid APIs"
        />
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-text-main">Number of Ideas</legend>
        <div className="grid grid-cols-2 gap-3">
          {DISCOVERY_IDEA_COUNTS.map((count) => {
            const isSelected = brief.ideaCount === count;
            return (
              <button
                key={count}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ ideaCount: count })}
                className={cn(
                  "min-h-[44px] rounded-xl border px-4 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {count} Ideas
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="rounded-xl border border-border-main bg-bg-secondary px-4 py-3 text-xs">
        <p className="font-semibold text-text-main">Your brief</p>
        <p className="mt-1 truncate text-text-secondary" title={briefSummary}>
          {briefSummary}
        </p>
      </div>

      {!canGenerate && (
        <p role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2.5 text-xs text-warning-text">
          Please complete your answers in Step 1 (Project Domain) and Step 2 (Team &amp; Stack) before generating ideas.
        </p>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-border-main pt-5">
        <Button type="button" variant="secondary" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Button>
        <Button type="button" onClick={onGenerate} disabled={!canGenerate}>
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Generate Project Ideas
        </Button>
      </div>
    </div>
  );
}
