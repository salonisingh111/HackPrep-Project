import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadSavedDiscoveryIdeas } from "@/lib/idea-discovery/server";
import {
  DEFAULT_DISCOVERY_BRIEF,
  DISCOVERY_DIFFICULTIES,
  DISCOVERY_DOMAINS,
  DISCOVERY_DURATIONS,
  DISCOVERY_TEAM_SIZES,
  type DiscoveryDifficulty,
  type IdeaDiscoveryBrief,
} from "@/lib/idea-discovery/types";
import { loadUserSettings } from "@/lib/settings/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { IdeaDiscoveryWizardClient } from "@/components/project-builder/idea-discovery/IdeaDiscoveryWizardClient";

function pickOrDefault<T extends string>(val: string, list: readonly T[], fallback: T): T {
  return (list as readonly string[]).includes(val) ? (val as T) : fallback;
}

export default async function IdeaDiscoveryPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fidea-generator");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const [settings, saved] = await Promise.all([
    loadUserSettings(user.id),
    loadSavedDiscoveryIdeas(user.id),
  ]);

  const ai = settings.aiPreferences;
  const matchedDomain =
    ai.preferredDomains.find((d) => (DISCOVERY_DOMAINS as readonly string[]).includes(d)) ?? "";

  const initialBrief: IdeaDiscoveryBrief = {
    ...DEFAULT_DISCOVERY_BRIEF,
    domain: matchedDomain,
    difficulty: pickOrDefault(
      ai.defaultDifficulty,
      DISCOVERY_DIFFICULTIES,
      "Intermediate" as DiscoveryDifficulty
    ),
    availableTime: pickOrDefault(
      ai.preferredDuration === "48 hours" ? "24–48 Hours" : ai.preferredDuration,
      DISCOVERY_DURATIONS,
      "24–48 Hours"
    ),
    teamSize: pickOrDefault(
      ai.defaultTeamSize === "3 Members" || ai.defaultTeamSize === "4 Members"
        ? "3–4 Members"
        : ai.defaultTeamSize === "Individual"
          ? "Solo"
          : ai.defaultTeamSize,
      DISCOVERY_TEAM_SIZES,
      "3–4 Members"
    ),
    preferredTechnologies:
      ai.preferredTechnologies.length > 0 ? ai.preferredTechnologies : ["No Preference"],
  };

  return (
    <AppShell pageTitle="Idea Discovery" userName={displayName} userEmail={user.email}>
      <Suspense fallback={<div className="p-8 text-sm text-text-secondary">Loading Idea Discovery...</div>}>
        <IdeaDiscoveryWizardClient
          initialBrief={initialBrief}
          initialSavedRecords={saved.records}
        />
      </Suspense>
    </AppShell>
  );
}
