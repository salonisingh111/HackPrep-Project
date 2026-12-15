"use client";

import { ArrowLeft, Check, Sparkles } from "lucide-react";
import {
  DISCOVERY_IDEA_COUNTS,
  DISCOVERY_PRACTICAL_RULES,
  type IdeaDiscoveryBrief,
} from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { FinalBriefSummary } from "./FinalBriefSummary";

interface WizardStepRulesProps {
  brief: IdeaDiscoveryBrief;
  canGenerate: boolean;
  onChange: (patch: Partial<IdeaDiscoveryBrief>) => void;
  onJumpToStep: (step: 1 | 2) => void;
  onBack: () => void;
  onGenerate: () => void;
}

export function WizardStepRules({
  brief,
  canGenerate,
  onChange,
  onJumpToStep,
  onBack,
  onGenerate,
}: WizardStepRulesProps) {
  const toggleRulePreset = (rule: string) => {
    const current = brief.additionalRequirements.split(",").map((s) => s.trim()).filter(Boolean);
    const hasRule = current.some((r) => r.toLowerCase() === rule.toLowerCase());
    const next = hasRule
      ? current.filter((r) => r.toLowerCase() !== rule.toLowerCase())
      : [...current, rule];
    onChange({ additionalRequirements: next.join(", ") });
  };

  return (
    <div className="hp-fade-up space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-main">Any rules to follow?</h2>
        <p className="text-sm text-text-secondary">
          Add optional constraints, verify your full brief, and generate grounded ideas.
        </p>
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="discovery-rules" className="text-sm font-semibold text-text-main">
          Additional Requirements (optional)
        </Label>
        <div className="flex flex-wrap gap-2">
          {DISCOVERY_PRACTICAL_RULES.map((rule) => {
            const isSelected = brief.additionalRequirements.toLowerCase().includes(rule.toLowerCase());
            return (
              <button
                key={rule}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleRulePreset(rule)}
                className={cn(
                  "inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>{rule}</span>
              </button>
            );
          })}
        </div>
        <Input
          id="discovery-rules"
          type="text"
          value={brief.additionalRequirements}
          onChange={(e) => onChange({ additionalRequirements: e.target.value })}
          placeholder="Must use AI, no paid APIs, low budget, offline-ready..."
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
                  "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{count} Ideas</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <FinalBriefSummary brief={brief} onJumpToStep={onJumpToStep} />

      {!canGenerate && (
        <p role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2.5 text-xs text-warning-text">
          Complete all required fields in Step 1 (Domain &amp; Purpose) and Step 2 (Time &amp; Team Size) before generating ideas.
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
