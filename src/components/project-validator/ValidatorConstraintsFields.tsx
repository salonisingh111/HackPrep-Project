"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ValidatorConstraintsFieldsProps {
  input: ProjectValidatorInput;
  profileSkillsText: string;
  isDisabled: boolean;
  onChangeField: (field: keyof ProjectValidatorInput, value: string) => void;
}

const TEXTAREA_CLASS =
  "flex w-full rounded-lg border border-border-main bg-input-bg px-4 py-2.5 text-sm text-text-main placeholder:text-text-muted transition-colors duration-150 focus:border-accent-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function ValidatorConstraintsFields({
  input,
  profileSkillsText,
  isDisabled,
  onChangeField,
}: ValidatorConstraintsFieldsProps) {
  const [isOptionalOpen, setIsOptionalOpen] = React.useState(
    Boolean(input.teamSkills || input.judgingCriteria)
  );

  return (
    <>
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-text-main">Your constraints</h2>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="val-team-size" className="block text-xs font-semibold text-text-main">
              Team size
            </label>
            <Input
              id="val-team-size"
              placeholder="2 members"
              value={input.teamSize}
              onChange={(e) => onChangeField("teamSize", e.target.value)}
              disabled={isDisabled}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="val-dev-time" className="block text-xs font-semibold text-text-main">
              Development time
            </label>
            <Input
              id="val-dev-time"
              placeholder="2 weeks"
              value={input.developmentTime}
              onChange={(e) => onChangeField("developmentTime", e.target.value)}
              disabled={isDisabled}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="val-stack" className="block text-xs font-semibold text-text-main">
              Preferred stack
            </label>
            <Input
              id="val-stack"
              placeholder="React, Python"
              value={input.preferredStack}
              onChange={(e) => onChangeField("preferredStack", e.target.value)}
              disabled={isDisabled}
              required
            />
          </div>
        </div>
      </section>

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
          Optional: team skills and judging criteria
        </button>

        {isOptionalOpen && (
          <div className="grid gap-4 rounded-xl border border-border-main bg-bg-secondary/60 p-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="val-skills" className="text-xs font-semibold text-text-main">
                  Team skills
                </label>
                {profileSkillsText && (
                  <button
                    type="button"
                    onClick={() => onChangeField("teamSkills", profileSkillsText)}
                    className="min-h-[32px] text-[11px] font-semibold text-accent-primary hover:underline"
                  >
                    Fill from Profile
                  </button>
                )}
              </div>
              <textarea
                id="val-skills"
                rows={2}
                placeholder="e.g. React (Intermediate), FastAPI (Beginner)"
                value={input.teamSkills}
                onChange={(e) => onChangeField("teamSkills", e.target.value)}
                disabled={isDisabled}
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="val-judging" className="block text-xs font-semibold text-text-main">
                Judging criteria
              </label>
              <textarea
                id="val-judging"
                rows={2}
                placeholder="e.g. Innovation, working live demo, real user impact"
                value={input.judgingCriteria}
                onChange={(e) => onChangeField("judgingCriteria", e.target.value)}
                disabled={isDisabled}
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
