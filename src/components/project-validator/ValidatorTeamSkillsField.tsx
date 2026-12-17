"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ValidatorTeamSkillsFieldProps {
  skills: string[];
  profileSkills: string[];
  isDisabled: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onChangeSkills: (next: string[]) => void;
}

export function ValidatorTeamSkillsField({
  skills,
  profileSkills,
  isDisabled,
  inputRef,
  onChangeSkills,
}: ValidatorTeamSkillsFieldProps) {
  const [skillText, setSkillText] = React.useState("");

  const addSkill = () => {
    const val = skillText.trim();
    if (!val) return;
    if (!skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      onChangeSkills([...skills, val]);
    }
    setSkillText("");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="val-skills" className="text-xs font-semibold text-text-main">Team skills</label>
        {profileSkills.length > 0 && (
          <button
            type="button"
            onClick={() => onChangeSkills(profileSkills)}
            className="min-h-[32px] text-[11px] font-semibold text-accent-primary hover:underline"
          >
            Fill from Profile ({profileSkills.length})
          </button>
        )}
      </div>
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          id="val-skills"
          placeholder="Type a skill (e.g. TypeScript) and press Enter"
          value={skillText}
          onChange={(e) => setSkillText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
          disabled={isDisabled}
        />
        <button
          type="button"
          disabled={isDisabled || !skillText.trim()}
          onClick={addSkill}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border-main bg-bg-card px-3 text-xs font-semibold text-text-main hover:border-accent-primary disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </button>
      </div>
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span key={skill} className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-card px-2.5 py-1 text-xs text-text-main">
              {skill}
              <button type="button" aria-label={`Remove ${skill}`} onClick={() => onChangeSkills(skills.filter((s) => s !== skill))} className="text-text-muted hover:text-danger-text">
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
