export type WorkspaceTeamPresetKey = "duo" | "small" | "squad" | "open" | "custom";

export interface WorkspaceTeamPresetMeta {
  value: `preset:${WorkspaceTeamPresetKey}`;
  key: WorkspaceTeamPresetKey;
  label: string;
  teamSuffix: string;
  description: string;
}

export const WORKSPACE_TEAM_PRESETS: readonly WorkspaceTeamPresetMeta[] = [
  {
    value: "preset:duo",
    key: "duo",
    label: "2 Members · Duo team (create in Team Hub)",
    teamSuffix: "Duo",
    description: "2-member hackathon duo — invite your teammate in Team Hub.",
  },
  {
    value: "preset:small",
    key: "small",
    label: "3–4 Members · Small team (create in Team Hub)",
    teamSuffix: "Team",
    description: "3–4 member hackathon team — invite teammates in Team Hub.",
  },
  {
    value: "preset:squad",
    key: "squad",
    label: "5–6 Members · Full squad (create in Team Hub)",
    teamSuffix: "Squad",
    description: "5–6 member hackathon squad — invite teammates in Team Hub.",
  },
  {
    value: "preset:open",
    key: "open",
    label: "Open collaboration · Looking for teammates",
    teamSuffix: "Open Team",
    description: "Open to collaborators — discover and invite teammates in Team Hub.",
  },
  {
    value: "preset:custom",
    key: "custom",
    label: "+ Create a custom named team...",
    teamSuffix: "Team",
    description: "Custom hackathon team created directly from Project Workspace.",
  },
] as const;

export function parseTeamSelection(selection: string): {
  teamId: string | null;
  teamPreset: WorkspaceTeamPresetKey | null;
} {
  const trimmed = selection.trim();
  if (!trimmed) return { teamId: null, teamPreset: null };
  if (trimmed.startsWith("preset:")) {
    const key = trimmed.slice("preset:".length) as WorkspaceTeamPresetKey;
    if (WORKSPACE_TEAM_PRESETS.some((p) => p.key === key)) {
      return { teamId: null, teamPreset: key };
    }
  }
  return { teamId: trimmed, teamPreset: null };
}

export function buildTeamFromPreset(
  preset: WorkspaceTeamPresetKey,
  projectName: string,
  customTeamName?: string | null
): { name: string; description: string } {
  const meta = WORKSPACE_TEAM_PRESETS.find((p) => p.key === preset);
  const cleanCustom = (customTeamName ?? "").trim();
  if (preset === "custom" && cleanCustom.length >= 2) {
    return {
      name: cleanCustom.slice(0, 80),
      description: meta?.description ?? "Hackathon team created from Project Workspace.",
    };
  }
  const baseName = projectName.trim().slice(0, 60) || "Hackathon";
  return {
    name: `${baseName} ${meta?.teamSuffix ?? "Team"}`,
    description: meta?.description ?? "Hackathon team managed via Team Hub.",
  };
}
