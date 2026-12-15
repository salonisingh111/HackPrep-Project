"use client";

import { Check } from "lucide-react";
import { DISCOVERY_TECH_OPTIONS, togglePreferredTechnology } from "@/lib/idea-discovery/types";
import { cn } from "@/lib/utils";

interface PreferredTechSelectorProps {
  selectedTechnologies: string[];
  onChange: (technologies: string[]) => void;
}

export function PreferredTechSelector({
  selectedTechnologies,
  onChange,
}: PreferredTechSelectorProps) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="text-sm font-semibold text-text-main">Preferred Technologies</legend>
      <div className="flex flex-wrap gap-2">
        {DISCOVERY_TECH_OPTIONS.map((tech) => {
          const isSelected = selectedTechnologies.includes(tech);
          return (
            <button
              key={tech}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(togglePreferredTechnology(selectedTechnologies, tech))}
              className={cn(
                "inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
              )}
            >
              {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              <span>{tech}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
