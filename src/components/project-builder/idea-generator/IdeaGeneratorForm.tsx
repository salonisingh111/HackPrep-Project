"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { IdeaGeneratorInput } from "@/lib/project-builder/idea-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DURATION_OPTIONS = ["24 hours", "48 hours", "72 hours"] as const;
const TEAM_SIZE_OPTIONS = [
  "Individual",
  "2 Members",
  "3 Members",
  "4 Members",
  "5 or More Members",
] as const;
const DIFFICULTY_OPTIONS = ["Beginner", "Intermediate", "Advanced", "Any Difficulty"] as const;
const COUNT_OPTIONS: readonly (3 | 5 | 8)[] = [3, 5, 8];

interface IdeaGeneratorFormProps {
  value: IdeaGeneratorInput;
  onChange: (next: IdeaGeneratorInput) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  validationError: string | null;
}

function parseCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter((part, idx, arr) => part.length > 0 && arr.indexOf(part) === idx);
}

export function IdeaGeneratorForm({
  value,
  onChange,
  onSubmit,
  isGenerating,
  validationError,
}: IdeaGeneratorFormProps) {
  const [interestsText, setInterestsText] = React.useState(value.interests.join(", "));
  const [skillsText, setSkillsText] = React.useState(value.skills.join(", "));
  const [preferredTechText, setPreferredTechText] = React.useState(value.preferredTech.join(", "));
  const [hasMoreOptions, setHasMoreOptions] = React.useState(false);

  React.useEffect(() => {
    if (value.interests.length > 0 && interestsText.trim() === "") {
      setInterestsText(value.interests.join(", "));
    }
    if (value.skills.length > 0 && skillsText.trim() === "") {
      setSkillsText(value.skills.join(", "));
    }
    if (value.preferredTech.length > 0 && preferredTechText.trim() === "") {
      setPreferredTechText(value.preferredTech.join(", "));
    }
  }, [value.interests, value.skills, value.preferredTech, interestsText, skillsText, preferredTechText]);

  const isReady = value.interests.length > 0 && value.skills.length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8"
      noValidate
    >
      <div>
        <h2 className="text-xl font-bold text-text-main sm:text-2xl">
          Tell us what you want to build
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          A little context helps shape more relevant project ideas.
        </p>
      </div>

      {/* A. Interests or problem spaces * */}
      <div className="space-y-2">
        <Label htmlFor="interests-input" className="text-sm font-semibold text-text-main">
          Interests or problem spaces <span className="text-accent-primary">*</span>
        </Label>
        <Input
          id="interests-input"
          type="text"
          value={interestsText}
          disabled={isGenerating}
          placeholder="e.g. accessibility, climate, education"
          onChange={(e) => {
            const raw = e.target.value;
            setInterestsText(raw);
            onChange({ ...value, interests: parseCommaList(raw) });
          }}
        />
        <p className="text-sm text-text-secondary">What problems would you enjoy working on?</p>
      </div>

      {/* B. Your current skills * */}
      <div className="space-y-2">
        <Label htmlFor="skills-input" className="text-sm font-semibold text-text-main">
          Your current skills <span className="text-accent-primary">*</span>
        </Label>
        <Input
          id="skills-input"
          type="text"
          value={skillsText}
          disabled={isGenerating}
          placeholder="e.g. JavaScript, React, Python"
          onChange={(e) => {
            const raw = e.target.value;
            setSkillsText(raw);
            onChange({ ...value, skills: parseCommaList(raw) });
          }}
        />
        <p className="text-sm text-text-secondary">Add technologies you are comfortable using.</p>
      </div>

      {/* D. Hackathon duration */}
      <div className="space-y-2.5">
        <Label className="text-sm font-semibold text-text-main">Hackathon duration</Label>
        <div className="flex flex-wrap gap-2.5">
          {DURATION_OPTIONS.map((option) => {
            const isSelected = value.duration.toLowerCase() === option.toLowerCase();
            return (
              <button
                key={option}
                type="button"
                disabled={isGenerating}
                aria-pressed={isSelected}
                onClick={() => onChange({ ...value, duration: option })}
                className={cn(
                  "min-h-[44px] rounded-lg border px-4 text-sm font-medium transition-colors duration-150",
                  isSelected
                    ? "border-accent-primary bg-accent-soft text-accent-primary"
                    : "border-border-main bg-bg-secondary text-text-secondary hover:border-accent-primary/45 hover:text-text-main"
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* G. Hackathon theme or goal */}
      <div className="space-y-2">
        <Label htmlFor="theme-goal" className="text-sm font-semibold text-text-main">
          Hackathon theme or goal
        </Label>
        <textarea
          id="theme-goal"
          rows={4}
          disabled={isGenerating}
          value={value.themeOrGoal}
          onChange={(e) => onChange({ ...value, themeOrGoal: e.target.value })}
          placeholder="Add a theme, audience or challenge to focus your ideas"
          className="w-full rounded-lg border border-border-main bg-input-bg p-3.5 text-sm text-text-main placeholder:text-text-muted focus:border-accent-primary focus:outline-none disabled:opacity-50"
        />
      </div>

      {/* Optional Advanced Customization (Preferred Tech, Team Size, Difficulty, Count) */}
      <div>
        <button
          type="button"
          onClick={() => setHasMoreOptions((prev) => !prev)}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-accent-primary hover:text-accent-secondary"
        >
          {hasMoreOptions ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
          More options (preferred stack, team size, difficulty, count)
        </button>

        {hasMoreOptions && (
          <div className="mt-4 space-y-4 rounded-xl border border-border-main bg-bg-secondary p-4">
            <div className="space-y-2">
              <Label htmlFor="tech-input" className="text-sm font-medium">
                Preferred technologies (optional)
              </Label>
              <Input
                id="tech-input"
                type="text"
                value={preferredTechText}
                disabled={isGenerating}
                placeholder="e.g. Next.js, Supabase, PostgreSQL"
                onChange={(e) => {
                  const raw = e.target.value;
                  setPreferredTechText(raw);
                  onChange({ ...value, preferredTech: parseCommaList(raw) });
                }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="team-size-select" className="text-sm font-medium">
                  Team size
                </Label>
                <select
                  id="team-size-select"
                  value={value.teamSize}
                  disabled={isGenerating}
                  onChange={(e) => onChange({ ...value, teamSize: e.target.value })}
                  className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main focus:border-accent-primary focus:outline-none"
                >
                  {TEAM_SIZE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="difficulty-select" className="text-sm font-medium">
                  Difficulty
                </Label>
                <select
                  id="difficulty-select"
                  value={value.difficulty}
                  disabled={isGenerating}
                  onChange={(e) => onChange({ ...value, difficulty: e.target.value })}
                  className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main focus:border-accent-primary focus:outline-none"
                >
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="count-select" className="text-sm font-medium">
                  Number of ideas
                </Label>
                <select
                  id="count-select"
                  value={value.ideaCount}
                  disabled={isGenerating}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      ideaCount: Number(e.target.value) as 3 | 5 | 8,
                    })
                  }
                  className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main focus:border-accent-primary focus:outline-none"
                >
                  {COUNT_OPTIONS.map((count) => (
                    <option key={count} value={count}>
                      {count} Ideas
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {validationError && (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text"
        >
          {validationError}
        </div>
      )}

      <div className="space-y-2.5 pt-1">
        <button
          type="submit"
          disabled={isGenerating}
          className={cn(
            "flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60",
            isReady
              ? "bg-accent-primary text-accent-primary-fg hover:bg-accent-secondary"
              : "border border-border-main bg-bg-secondary text-text-main hover:border-accent-primary/45"
          )}
        >
          {isGenerating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isGenerating ? "Generating project ideas..." : "Generate project ideas"}
        </button>
        <p className="text-sm text-text-secondary">
          {isReady
            ? "Ready to generate tailored hackathon ideas."
            : "Add your interests and skills to continue."}
        </p>
      </div>
    </form>
  );
}
