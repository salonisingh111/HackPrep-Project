"use client";

import * as React from "react";
import { Check, Plus, Users, X } from "lucide-react";
import { DISCOVERY_TEAM_SKILL_PRESETS } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface WizardStepSkillsProps {
  selectedSkills: string[];
  teamSize: string;
  profileSkills: string[];
  teamSkillsByMember: { memberName: string; skills: string[] }[];
  onChange: (skills: string[]) => void;
}

export function WizardStepSkills({
  selectedSkills,
  teamSize,
  profileSkills,
  teamSkillsByMember,
  onChange,
}: WizardStepSkillsProps) {
  const [customSkill, setCustomSkill] = React.useState("");

  const availableChoices = React.useMemo(
    () => Array.from(new Set([...DISCOVERY_TEAM_SKILL_PRESETS, ...profileSkills, ...selectedSkills])),
    [profileSkills, selectedSkills]
  );

  const toggleSkill = (skill: string) => {
    onChange(
      selectedSkills.includes(skill)
        ? selectedSkills.filter((s) => s !== skill)
        : [...selectedSkills, skill]
    );
  };

  const handleAddCustom = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!selectedSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selectedSkills, trimmed]);
    }
    setCustomSkill("");
  };

  const handleMergeTeammateSkills = () => {
    const combined = new Set(selectedSkills);
    teamSkillsByMember.forEach((m) => m.skills.forEach((s) => combined.add(s)));
    onChange(Array.from(combined));
  };

  return (
    <fieldset className="space-y-3 rounded-xl border border-border-main bg-bg-secondary/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <legend className="text-sm font-semibold text-text-main">What skills are available in your team?</legend>
        {profileSkills.length > 0 && (
          <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
            Profile skills loaded ({profileSkills.length})
          </span>
        )}
      </div>

      <p className="text-xs text-text-secondary">Only select skills your team genuinely has. Leave blank if exploring.</p>

      <div className="flex flex-wrap gap-2">
        {availableChoices.map((skill) => {
          const isSelected = selectedSkills.includes(skill);
          return (
            <button
              key={skill}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleSkill(skill)}
              className={cn(
                "inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-card text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
              )}
            >
              {isSelected ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Plus className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />}
              <span>{skill}</span>
            </button>
          );
        })}
      </div>

      {teamSize !== "Solo" && teamSkillsByMember.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-main bg-bg-card px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-text-secondary">
            <Users className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            {teamSkillsByMember.length} teammate(s) share public skills
          </span>
          <button type="button" onClick={handleMergeTeammateSkills} className="font-semibold text-accent-primary hover:underline">
            Include teammate skills
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <Label htmlFor="discovery-custom-skill" className="sr-only">Add a custom team skill</Label>
          <Input
            id="discovery-custom-skill"
            type="text"
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddCustom(); } }}
            placeholder="Add custom skill (e.g., Docker, Figma, TensorFlow)..."
          />
        </div>
        <Button type="button" variant="secondary" onClick={handleAddCustom} disabled={!customSkill.trim()}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add Skill
        </Button>
      </div>

      {selectedSkills.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-text-secondary">
          <span className="font-semibold text-text-main">Selected ({selectedSkills.length}):</span>
          {selectedSkills.map((s) => (
            <button key={s} type="button" onClick={() => toggleSkill(s)} aria-label={`Remove skill ${s}`} className="inline-flex items-center gap-1 rounded-md border border-accent-primary/35 bg-accent-soft px-2 py-0.5 font-medium text-accent-primary hover:opacity-80">
              {s} <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </fieldset>
  );
}
