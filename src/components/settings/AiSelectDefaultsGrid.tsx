"use client";

import * as React from "react";
import {
  AI_DIFFICULTY_OPTIONS,
  AI_DURATION_OPTIONS,
  AI_PROJECT_TYPE_OPTIONS,
  AI_TEAM_SIZE_OPTIONS,
  type AiProjectPreferences,
} from "@/lib/settings/types";
import { Label } from "@/components/ui/label";

interface AiSelectDefaultsGridProps {
  prefs: AiProjectPreferences;
  disabled: boolean;
  onChange: <K extends keyof AiProjectPreferences>(key: K, value: AiProjectPreferences[K]) => void;
}

export function AiSelectDefaultsGrid({ prefs, disabled, onChange }: AiSelectDefaultsGridProps) {
  const fields: readonly {
    id: string;
    label: string;
    key: "defaultDifficulty" | "preferredProjectType" | "defaultTeamSize" | "preferredDuration";
    options: readonly string[];
  }[] = [
    { id: "ai-difficulty", label: "Default Project Difficulty", key: "defaultDifficulty", options: AI_DIFFICULTY_OPTIONS },
    { id: "ai-type", label: "Preferred Project Type", key: "preferredProjectType", options: AI_PROJECT_TYPE_OPTIONS },
    { id: "ai-team-size", label: "Default Team Size", key: "defaultTeamSize", options: AI_TEAM_SIZE_OPTIONS },
    { id: "ai-duration", label: "Preferred Project Duration", key: "preferredDuration", options: AI_DURATION_OPTIONS },
  ];

  return (
    <div className="grid gap-4 border-t border-border-main pt-6 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.id} className="space-y-1.5">
          <Label htmlFor={field.id}>{field.label}</Label>
          <select
            id={field.id}
            value={prefs[field.key]}
            disabled={disabled}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="h-11 w-full rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {field.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
