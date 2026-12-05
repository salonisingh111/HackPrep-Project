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
      className="space-y-6 rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/88 p-6 backdrop-blur-md sm:p-8"
      noValidate
    >
      <div>
        <h2 className="text-xl font-bold text-[#F4F5F2] sm:text-2xl">
          Tell us what you want to build
        </h2>
        <p className="mt-1 text-sm text-[#A5B0AA]">
          A little context helps shape more relevant project ideas.
        </p>
      </div>

      {/* A. Interests or problem spaces * */}
      <div className="space-y-2">
        <Label htmlFor="interests-input" className="text-sm font-semibold text-[#F4F5F2]">
          Interests or problem spaces <span className="text-[#62E6AE]">*</span>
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
        <p className="text-sm text-[#A5B0AA]">What problems would you enjoy working on?</p>
      </div>

      {/* B. Your current skills * */}
      <div className="space-y-2">
        <Label htmlFor="skills-input" className="text-sm font-semibold text-[#F4F5F2]">
          Your current skills <span className="text-[#62E6AE]">*</span>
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
        <p className="text-sm text-[#A5B0AA]">Add technologies you are comfortable using.</p>
      </div>

      {/* D. Hackathon duration */}
      <div className="space-y-2.5">
        <Label className="text-sm font-semibold text-[#F4F5F2]">Hackathon duration</Label>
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
                    ? "border-[#62E6AE] bg-[#62E6AE]/18 text-[#9BEBC7]"
                    : "border-[#9BEBC7]/18 bg-[#050B09]/75 text-[#A5B0AA] hover:border-[#9BEBC7]/35 hover:text-[#F4F5F2]"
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
        <Label htmlFor="theme-goal" className="text-sm font-semibold text-[#F4F5F2]">
          Hackathon theme or goal
        </Label>
        <textarea
          id="theme-goal"
          rows={4}
          disabled={isGenerating}
          value={value.themeOrGoal}
          onChange={(e) => onChange({ ...value, themeOrGoal: e.target.value })}
          placeholder="Add a theme, audience or challenge to focus your ideas"
          className="w-full rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] p-3.5 text-sm text-[#F4F5F2] placeholder:text-[#A5B0AA]/60 focus:border-[#62E6AE] focus:outline-none disabled:opacity-50"
        />
      </div>

      {/* Optional Advanced Customization (Preferred Tech, Team Size, Difficulty, Count) */}
      <div>
        <button
          type="button"
          onClick={() => setHasMoreOptions((prev) => !prev)}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#9BEBC7] hover:text-[#62E6AE]"
        >
          {hasMoreOptions ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
          More options (preferred stack, team size, difficulty, count)
        </button>

        {hasMoreOptions && (
          <div className="mt-4 space-y-4 rounded-xl border border-[#9BEBC7]/12 bg-[#050B09]/65 p-4">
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
                  className="min-h-[44px] w-full rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] px-3 text-sm text-[#F4F5F2] focus:border-[#62E6AE] focus:outline-none"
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
                  className="min-h-[44px] w-full rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] px-3 text-sm text-[#F4F5F2] focus:border-[#62E6AE] focus:outline-none"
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
                  className="min-h-[44px] w-full rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] px-3 text-sm text-[#F4F5F2] focus:border-[#62E6AE] focus:outline-none"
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
          className="rounded-xl border border-rose-400/35 bg-rose-950/35 px-4 py-3 text-sm text-rose-200"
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
              ? "bg-[#62E6AE] text-[#050B09] hover:bg-[#9BEBC7]"
              : "border border-[#62E6AE]/20 bg-[#153B2B] text-[#9BEBC7] hover:border-[#62E6AE]/45 hover:bg-[#194734]"
          )}
        >
          {isGenerating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isGenerating ? "Generating project ideas..." : "Generate project ideas"}
        </button>
        <p className="text-sm text-[#A5B0AA]">
          {isReady
            ? "Ready to generate tailored hackathon ideas."
            : "Add your interests and skills to continue."}
        </p>
      </div>
    </form>
  );
}
