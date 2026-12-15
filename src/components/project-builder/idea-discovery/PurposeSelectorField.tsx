"use client";

import { Check } from "lucide-react";
import { DISCOVERY_PURPOSES, type DiscoveryPurpose } from "@/lib/idea-discovery/types";
import { cn } from "@/lib/utils";

const PURPOSE_HINTS: Record<DiscoveryPurpose, string> = {
  Hackathon: "Demo impact & sprint feasibility",
  "Portfolio Project": "Architecture depth & resume value",
  "Learning & Skill Development": "Skill growth & clear milestones",
  "Real-world Problem Solving": "User utility & practical adoption",
};

interface PurposeSelectorFieldProps {
  selectedPurpose: DiscoveryPurpose;
  onSelect: (purpose: DiscoveryPurpose) => void;
}

export function PurposeSelectorField({
  selectedPurpose,
  onSelect,
}: PurposeSelectorFieldProps) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="text-sm font-semibold text-text-main">
        What are you building this project for? <span className="text-accent-primary">*</span>
      </legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {DISCOVERY_PURPOSES.map((purpose) => {
          const isSelected = selectedPurpose === purpose;
          return (
            <button
              key={purpose}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(purpose)}
              className={cn(
                "flex min-h-[56px] items-start gap-2.5 rounded-xl border p-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected
                  ? "border-accent-primary bg-accent-soft text-text-main"
                  : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  isSelected
                    ? "border-accent-primary bg-accent-primary text-accent-primary-fg"
                    : "border-border-main bg-bg-card"
                )}
                aria-hidden="true"
              >
                {isSelected && <Check className="h-3 w-3" />}
              </span>
              <span>
                <span className={cn("block text-xs font-semibold", isSelected ? "text-accent-primary" : "text-text-main")}>
                  {purpose}
                </span>
                <span className="mt-0.5 block text-[11px] text-text-secondary">
                  {PURPOSE_HINTS[purpose]}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
