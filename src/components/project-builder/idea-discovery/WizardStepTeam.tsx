"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  DISCOVERY_DIFFICULTIES,
  DISCOVERY_DURATIONS,
  DISCOVERY_TEAM_SIZES,
  DISCOVERY_TECH_OPTIONS,
  type DiscoveryDifficulty,
  type IdeaDiscoveryBrief,
} from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface WizardStepTeamProps {
  brief: IdeaDiscoveryBrief;
  onChange: (patch: Partial<IdeaDiscoveryBrief>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function WizardStepTeam({ brief, onChange, onBack, onNext }: WizardStepTeamProps) {
  const toggleTech = (tech: string) => {
    const current = brief.preferredTechnologies;
    if (tech === "No Preference") {
      onChange({ preferredTechnologies: ["No Preference"] });
      return;
    }
    const withoutDefault = current.filter((item) => item !== "No Preference");
    const next = withoutDefault.includes(tech)
      ? withoutDefault.filter((item) => item !== tech)
      : [...withoutDefault, tech];
    onChange({
      preferredTechnologies: next.length > 0 ? next : ["No Preference"],
    });
  };

  return (
    <div className="hp-fade-up space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-main">What can your team build?</h2>
        <p className="text-sm text-text-secondary">
          Align scope with experience level, timeline, team size, and preferred stack.
        </p>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-text-main">Difficulty</legend>
        <div className="grid grid-cols-3 gap-2.5">
          {DISCOVERY_DIFFICULTIES.map((level) => {
            const isSelected = brief.difficulty === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ difficulty: level as DiscoveryDifficulty })}
                className={cn(
                  "min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring sm:text-sm",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {level}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="discovery-duration">Available Development Time</Label>
          <select
            id="discovery-duration"
            value={brief.availableTime}
            onChange={(e) => onChange({ availableTime: e.target.value })}
            className="h-11 w-full rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-focus-ring/40"
          >
            {DISCOVERY_DURATIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="discovery-team-size">Team Size</Label>
          <select
            id="discovery-team-size"
            value={brief.teamSize}
            onChange={(e) => onChange({ teamSize: e.target.value })}
            className="h-11 w-full rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-focus-ring/40"
          >
            {DISCOVERY_TEAM_SIZES.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-text-main">Preferred Technologies</legend>
        <div className="flex flex-wrap gap-2">
          {DISCOVERY_TECH_OPTIONS.map((tech) => {
            const isSelected = brief.preferredTechnologies.includes(tech);
            return (
              <button
                key={tech}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleTech(tech)}
                className={cn(
                  "min-h-[44px] rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {tech}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center justify-between gap-3 border-t border-border-main pt-5">
        <Button type="button" variant="secondary" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Button>
        <Button type="button" onClick={onNext}>
          Next
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
