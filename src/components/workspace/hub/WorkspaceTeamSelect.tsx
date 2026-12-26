"use client";

import Link from "next/link";
import type { WorkspaceTeamSummary } from "@/lib/workspace/types";
import { WORKSPACE_TEAM_PRESETS } from "@/lib/workspace/team-presets";
import { Input } from "@/components/ui/input";

interface WorkspaceTeamSelectProps {
  id: string;
  label?: string;
  value: string;
  customTeamName: string;
  teams: WorkspaceTeamSummary[];
  isDisabled?: boolean;
  onChangeSelection: (value: string) => void;
  onChangeCustomTeamName: (value: string) => void;
}

export function WorkspaceTeamSelect({
  id,
  label = "Team",
  value,
  customTeamName,
  teams,
  isDisabled = false,
  onChangeSelection,
  onChangeCustomTeamName,
}: WorkspaceTeamSelectProps) {
  const isCustomSelected = value === "preset:custom";

  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <label htmlFor={id} className="font-semibold text-text-main">{label}</label>
        <select
          id={id}
          value={value}
          disabled={isDisabled}
          onChange={(e) => onChangeSelection(e.target.value)}
          className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-focus-ring"
        >
          <option value="">Working solo (just me)</option>
          {teams.length > 0 && (
            <optgroup label="Your Team Hub teams">
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.members.length} {t.members.length === 1 ? "member" : "members"})
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label="Create a team setup now">
            {WORKSPACE_TEAM_PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      {isCustomSelected && (
        <div className="space-y-1">
          <label htmlFor={`${id}-custom`} className="font-semibold text-text-main">
            New team name
          </label>
          <Input
            id={`${id}-custom`}
            value={customTeamName}
            disabled={isDisabled}
            onChange={(e) => onChangeCustomTeamName(e.target.value)}
            placeholder="e.g. ByteBuilders"
            maxLength={80}
            required
          />
        </div>
      )}

      <p className="pt-0.5 text-[11px] text-text-secondary">
        {value.startsWith("preset:")
          ? "Automatically creates a team in Team Hub so you can invite members anytime."
          : "Teams and invites are managed in Team Hub."}{" "}
        <Link href="/team-hub" className="font-semibold text-accent-primary hover:underline">
          Open Team Hub
        </Link>
      </p>
    </div>
  );
}
