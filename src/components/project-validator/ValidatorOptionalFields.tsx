"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ValidatorOptionalFieldsProps {
  input: ProjectValidatorInput;
  profileSkills: string[];
  isDisabled: boolean;
  onChangeField: (field: keyof ProjectValidatorInput, value: string | string[]) => void;
}

const TEXTAREA_CLASS =
  "flex w-full rounded-lg border border-border-main bg-input-bg px-4 py-2.5 text-sm text-text-main placeholder:text-text-muted transition-colors duration-150 focus:border-accent-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function ValidatorOptionalFields({
  input,
  profileSkills,
  isDisabled,
  onChangeField,
}: ValidatorOptionalFieldsProps) {
  const [isOptionalOpen, setIsOptionalOpen] = React.useState(
    Boolean(
      input.targetUsers ||
        input.techStack.length > 0 ||
        input.teamSkills.length > 0 ||
        input.judgingCriteria
    )
  );
  const [stackText, setStackText] = React.useState(input.techStack.join(", "));
  const [skillsText, setSkillsText] = React.useState(input.teamSkills.join(", "));

  React.useEffect(() => {
    setStackText(input.techStack.join(", "));
  }, [input.techStack]);

  React.useEffect(() => {
    setSkillsText(input.teamSkills.join(", "));
  }, [input.teamSkills]);

  const toList = (raw: string) => raw.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <div className="space-y-3">
      <button
        type="button"
        aria-expanded={isOptionalOpen}
        onClick={() => setIsOptionalOpen((prev) => !prev)}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-1 text-xs font-semibold text-text-main transition-colors duration-150 hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <ChevronRight
          className={cn("h-4 w-4 transition-transform duration-150", isOptionalOpen && "rotate-90")}
          aria-hidden="true"
        />
        Optional details: target users, preferred stack, team skills, judging criteria
      </button>

      {isOptionalOpen && (
        <div className="grid gap-4 rounded-xl border border-border-main bg-bg-secondary/60 p-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="val-target-users" className="block text-xs font-semibold text-text-main">
              Target users
            </label>
            <Input
              id="val-target-users"
              placeholder="e.g. Undergraduate students"
              value={input.targetUsers}
              onChange={(e) => onChangeField("targetUsers", e.target.value)}
              disabled={isDisabled}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="val-stack" className="block text-xs font-semibold text-text-main">
              Preferred tech stack (comma-separated)
            </label>
            <Input
              id="val-stack"
              placeholder="e.g. React, Python, PostgreSQL"
              value={stackText}
              onChange={(e) => {
                setStackText(e.target.value);
                onChangeField("techStack", toList(e.target.value));
              }}
              disabled={isDisabled}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="val-skills" className="text-xs font-semibold text-text-main">
                Team skills (comma-separated)
              </label>
              {profileSkills.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeField("teamSkills", profileSkills)}
                  className="min-h-[32px] text-[11px] font-semibold text-accent-primary hover:underline"
                >
                  Fill from Profile
                </button>
              )}
            </div>
            <textarea
              id="val-skills"
              rows={2}
              placeholder="Leave blank if unknown, or enter e.g. React, SQL, FastAPI"
              value={skillsText}
              onChange={(e) => {
                setSkillsText(e.target.value);
                onChangeField("teamSkills", toList(e.target.value));
              }}
              disabled={isDisabled}
              className={TEXTAREA_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="val-judging" className="block text-xs font-semibold text-text-main">
              Hackathon requirements or judging criteria
            </label>
            <textarea
              id="val-judging"
              rows={2}
              placeholder="e.g. Working prototype, innovation, no paid APIs"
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
