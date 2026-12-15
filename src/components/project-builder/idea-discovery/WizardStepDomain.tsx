"use client";

import { ArrowRight, Check } from "lucide-react";
import {
  DISCOVERY_DOMAINS,
  resolveEffectiveDomain,
  type IdeaDiscoveryBrief,
} from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { PurposeSelectorField } from "./PurposeSelectorField";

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
  const effectiveDomain = resolveEffectiveDomain(brief);
  const canProceed = effectiveDomain.length > 0 && Boolean(brief.projectPurpose);

  return (
    <div className="hp-fade-up space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-main">What do you want to solve?</h2>
        <p className="text-sm text-text-secondary">
          Choose your focus domain, clarify your goal, and optionally describe a problem space.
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
                onClick={() =>
                  onChange({ domain, customDomain: domain === "Other" ? brief.customDomain : "" })
                }
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>{domain}</span>
              </button>
            );
          })}
        </div>

        {brief.domain === "Other" && (
          <div className="mt-3 space-y-1.5 rounded-xl border border-border-main bg-bg-secondary p-4">
            <Label htmlFor="discovery-custom-domain" className="text-xs font-semibold text-text-main">
              Custom Domain <span className="text-accent-primary">*</span>
            </Label>
            <Input
              id="discovery-custom-domain"
              type="text"
              maxLength={80}
              value={brief.customDomain}
              onChange={(e) => onChange({ customDomain: e.target.value })}
              placeholder="e.g., Legal Tech, Accessibility, Space Tech, DevTools"
            />
            {!brief.customDomain.trim() && (
              <p className="text-[11px] text-text-muted">Enter a domain name to continue.</p>
            )}
          </div>
        )}
      </fieldset>

      <PurposeSelectorField
        selectedPurpose={brief.projectPurpose}
        onSelect={(projectPurpose) => onChange({ projectPurpose })}
      />

      <div className="space-y-2">
        <Label htmlFor="discovery-problem" className="text-sm font-semibold text-text-main">
          Problem Statement / Project Context (optional)
        </Label>
        <textarea
          id="discovery-problem"
          rows={3}
          value={brief.problemStatement}
          onChange={(e) => onChange({ problemStatement: e.target.value })}
          placeholder="Describe a real-world challenge, target users, or workflow gap — or leave blank to explore across this domain..."
          className="w-full rounded-xl border border-border-main bg-input-bg p-3.5 text-sm text-text-main placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-focus-ring/40"
        />
      </div>

      {validationError && (
        <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">
          {validationError}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-border-main pt-5">
        <p className="text-xs text-text-muted">
          {canProceed ? `Selected: ${effectiveDomain} · ${brief.projectPurpose}` : "Select a project domain to continue."}
        </p>
        <Button type="button" onClick={onNext} disabled={!canProceed}>
          Next
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
