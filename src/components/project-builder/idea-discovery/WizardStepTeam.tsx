"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import {
  DISCOVERY_DIFFICULTIES,
  DISCOVERY_DURATIONS,
  DISCOVERY_TEAM_SIZES,
  isStepTwoValid,
  type DiscoveryDifficulty,
  type IdeaDiscoveryBrief,
} from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { PreferredTechSelector } from "./PreferredTechSelector";
import { WizardStepSkills } from "./WizardStepSkills";

interface WizardStepTeamProps {
  brief: IdeaDiscoveryBrief;
  profileSkills: string[];
  teamSkillsByMember: { memberName: string; skills: string[] }[];
  validationError: string | null;
  onChange: (patch: Partial<IdeaDiscoveryBrief>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function WizardStepTeam({
  brief,
  profileSkills,
  teamSkillsByMember,
  validationError,
  onChange,
  onBack,
  onNext,
}: WizardStepTeamProps) {
  const canContinue = isStepTwoValid(brief);

  return (
    <div className="hp-fade-up space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-text-main">What can your team build?</h2>
        <p className="text-sm text-text-secondary">
          Align complexity, development timeline, team skills, and preferred stack.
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
                  "inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring sm:text-sm",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>{level}</span>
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
            onChange={(e) => onChange({ availableTime: e.target.value, customTime: e.target.value === "Custom" ? brief.customTime : "" })}
            className="h-11 w-full rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-focus-ring/40"
          >
            {DISCOVERY_DURATIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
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
            {DISCOVERY_TEAM_SIZES.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
      </div>

      {brief.availableTime === "Custom" && (
        <div className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary p-4">
          <Label htmlFor="discovery-custom-time" className="text-xs font-semibold text-text-main">
            Custom Development Time <span className="text-accent-primary">*</span>
          </Label>
          <Input
            id="discovery-custom-time"
            type="text"
            maxLength={60}
            value={brief.customTime}
            onChange={(e) => onChange({ customTime: e.target.value })}
            placeholder="e.g., 72 Hours, 10 Days, 6 Weeks"
          />
          {brief.customTime.trim().length < 2 && (
            <p className="text-[11px] text-text-muted">Specify your custom development duration to continue.</p>
          )}
        </div>
      )}

      <WizardStepSkills
        selectedSkills={brief.teamSkills}
        teamSize={brief.teamSize}
        profileSkills={profileSkills}
        teamSkillsByMember={teamSkillsByMember}
        onChange={(teamSkills) => onChange({ teamSkills })}
      />

      <PreferredTechSelector
        selectedTechnologies={brief.preferredTechnologies}
        onChange={(preferredTechnologies) => onChange({ preferredTechnologies })}
      />

      {validationError && (
        <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">
          {validationError}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-border-main pt-5">
        <Button type="button" variant="secondary" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </Button>
        <Button type="button" onClick={onNext} disabled={!canContinue}>
          Next <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
