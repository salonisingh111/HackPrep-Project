"use client";

import * as React from "react";
import { Check, ChevronRight } from "lucide-react";
import { DISCOVERY_TECH_OPTIONS } from "@/lib/idea-discovery/types";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ValidatorTeamSkillsField } from "./ValidatorTeamSkillsField";

interface ValidatorOptionalFieldsProps {
  input: ProjectValidatorInput;
  profileSkills: string[];
  isDisabled: boolean;
  focusField?: keyof ProjectValidatorInput | null;
  onChangeField: (field: keyof ProjectValidatorInput, value: string | string[]) => void;
}

const TEXTAREA_CLASS =
  "flex w-full rounded-lg border border-border-main bg-input-bg px-4 py-2.5 text-sm text-text-main placeholder:text-text-muted transition-colors duration-150 focus:border-accent-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function ValidatorOptionalFields({
  input,
  profileSkills,
  isDisabled,
  focusField,
  onChangeField,
}: ValidatorOptionalFieldsProps) {
  const [isOptionalOpen, setIsOptionalOpen] = React.useState(
    Boolean(input.targetUsers || input.techStack.length > 0 || input.teamSkills.length > 0 || input.judgingCriteria || focusField)
  );
  const targetRef = React.useRef<HTMLInputElement>(null);
  const skillsRef = React.useRef<HTMLInputElement>(null);
  const judgingRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (!focusField) return;
    if (["targetUsers", "techStack", "teamSkills", "judgingCriteria"].includes(focusField)) {
      setIsOptionalOpen(true);
      const t = setTimeout(() => {
        if (focusField === "targetUsers") targetRef.current?.focus();
        if (focusField === "teamSkills") skillsRef.current?.focus();
        if (focusField === "judgingCriteria") judgingRef.current?.focus();
      }, 60);
      return () => clearTimeout(t);
    }
  }, [focusField]);

  const toggleStack = (tech: string) => {
    const exists = input.techStack.includes(tech);
    onChangeField("techStack", exists ? input.techStack.filter((t) => t !== tech) : [...input.techStack, tech]);
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        aria-expanded={isOptionalOpen}
        onClick={() => setIsOptionalOpen((prev) => !prev)}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-1 text-xs font-semibold text-text-main transition-colors duration-150 hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <ChevronRight className={cn("h-4 w-4 transition-transform duration-150", isOptionalOpen && "rotate-90")} aria-hidden="true" />
        Optional details: target users, preferred stack, team skills, judging criteria
      </button>

      {isOptionalOpen && (
        <div className="space-y-4 rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <div className="space-y-1.5">
            <label htmlFor="val-target-users" className="block text-xs font-semibold text-text-main">Target users</label>
            <Input
              ref={targetRef}
              id="val-target-users"
              placeholder="e.g. Undergraduate students preparing for finals"
              value={input.targetUsers}
              onChange={(e) => onChangeField("targetUsers", e.target.value)}
              disabled={isDisabled}
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-text-main">Preferred tech stack</span>
            <div className="flex flex-wrap gap-1.5">
              {DISCOVERY_TECH_OPTIONS.filter((t) => t !== "No Preference").map((tech) => {
                const isSelected = input.techStack.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isDisabled}
                    onClick={() => toggleStack(tech)}
                    className={cn(
                      "inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                      isSelected ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-card text-text-secondary hover:text-text-main"
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                    {tech}
                  </button>
                );
              })}
            </div>
          </div>

          <ValidatorTeamSkillsField
            skills={input.teamSkills}
            profileSkills={profileSkills}
            isDisabled={isDisabled}
            inputRef={skillsRef}
            onChangeSkills={(next) => onChangeField("teamSkills", next)}
          />

          <div className="space-y-1.5">
            <label htmlFor="val-judging" className="block text-xs font-semibold text-text-main">Hackathon judging criteria or constraints</label>
            <textarea
              ref={judgingRef}
              id="val-judging"
              rows={2}
              placeholder="e.g. Working live demo, Innovation, Feasibility, Clear pitch"
              value={input.judgingCriteria}
              onChange={(e) => onChangeField("judgingCriteria", e.target.value)}
              disabled={isDisabled}
              className={TEXTAREA_CLASS}
            />
          </div>
        </div>
      )}
    </div>
  );
}
