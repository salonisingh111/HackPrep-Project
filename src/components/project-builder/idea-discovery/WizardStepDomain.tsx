"use client";

import { ArrowRight } from "lucide-react";
import { DISCOVERY_DOMAINS, type IdeaDiscoveryBrief } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface WizardStepDomainProps {
  brief: IdeaDiscoveryBrief;
  validationError: string | null;
  onChange: (patch: Partial<IdeaDiscoveryBrief>) => void;
  onNext: () => void;
}

export function WizardStepDomain({
  brief,
  validationError,
  onChange,
  onNext,
}: WizardStepDomainProps) {
  return (
    <div className="hp-fade-up space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-main">What do you want to solve?</h2>
        <p className="text-sm text-text-secondary">
          Select a focus domain and optionally describe the problem space.
        </p>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-text-main">
          Project Domain <span className="text-accent-primary">*</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {DISCOVERY_DOMAINS.map((domain) => {
            const isSelected = brief.domain === domain;
            return (
              <button
                key={domain}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ domain })}
                className={cn(
                  "min-h-[44px] rounded-full border px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {domain}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="discovery-problem" className="text-sm font-semibold text-text-main">
          Problem Statement / Project Context (optional)
        </Label>
        <textarea
          id="discovery-problem"
          rows={4}
          value={brief.problemStatement}
          onChange={(e) => onChange({ problemStatement: e.target.value })}
          placeholder="Describe a real challenge, target users, or leave blank to explore ideas across this domain..."
          className="w-full rounded-xl border border-border-main bg-input-bg p-3.5 text-sm text-text-main placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-focus-ring/40"
        />
      </div>

      {validationError && (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text"
        >
          {validationError}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-border-main pt-5">
        <p className="text-xs text-text-muted">
          {brief.domain.trim() ? `Selected: ${brief.domain}` : "Select a project domain to continue."}
        </p>
        <Button type="button" onClick={onNext} disabled={!brief.domain.trim()}>
          Next
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
