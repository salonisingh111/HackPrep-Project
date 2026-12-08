import Link from "next/link";
import { redirect } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadProfilePageData } from "@/lib/profile/load-profile";
import { loadSavedIdeasForUser } from "@/lib/project-builder/saved-ideas-server";
import { loadUserSettings } from "@/lib/settings/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { IdeaGeneratorClient } from "@/components/project-builder/idea-generator/IdeaGeneratorClient";
import { Button } from "@/components/ui/button";

export default async function IdeaGeneratorPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fidea-generator");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const [settings, profileData, savedIdeas] = await Promise.all([
    loadUserSettings(user.id),
    loadProfilePageData(user),
    loadSavedIdeasForUser(user.id),
  ]);

  const { aiPreferences } = settings;
  const profileSkills = profileData.skills.map((s) => s.name);
  const initialDefaults = {
    interests:
      aiPreferences.preferredDomains.length > 0
        ? aiPreferences.preferredDomains
        : profileData.interests,
    skills:
      profileSkills.length > 0
        ? profileSkills
        : aiPreferences.preferredTechnologies,
    preferredTech: aiPreferences.preferredTechnologies,
    difficulty: aiPreferences.defaultDifficulty,
    teamSize: aiPreferences.defaultTeamSize,
    duration: aiPreferences.preferredDuration,
    themeOrGoal:
      aiPreferences.preferredProjectType && aiPreferences.preferredProjectType !== "Other"
        ? `Project focus: ${aiPreferences.preferredProjectType}`
        : "",
  };

  return (
    <AppShell pageTitle="AI Idea Generator" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-[1320px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-main pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">
              Project Builder
            </p>
            <h1 className="text-2xl font-bold text-text-main sm:text-3xl">AI Idea Generator</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Defaults are pre-filled from your Settings AI Preferences and My Profile skills. Edit any field freely per project.
            </p>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/settings">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Edit AI Defaults
            </Link>
          </Button>
        </header>

        <IdeaGeneratorClient
          isAuthenticated
          initialSavedIdeas={savedIdeas}
          initialDefaults={initialDefaults}
        />
      </div>
    </AppShell>
  );
}
