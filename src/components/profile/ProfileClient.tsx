"use client";

import * as React from "react";
import { computeProfileCompletion } from "@/lib/profile/stats";
import type { ProfilePageData, UserProfileRecord, UserSkill } from "@/lib/profile/types";
import { cn } from "@/lib/utils";
import { AppShell } from "@/components/app-shell/AppShell";
import { AccountSecurityTab } from "./AccountSecurityTab";
import { CollaborationTab } from "./CollaborationTab";
import { ExperienceEducationTab } from "./ExperienceEducationTab";
import { HackathonJourneyTab } from "./HackathonJourneyTab";
import { PersonalInfoTab } from "./PersonalInfoTab";
import { ProfileActivityCard } from "./ProfileActivityCard";
import { ProfileHeader } from "./ProfileHeader";
import { SkillsInterestsTab } from "./SkillsInterestsTab";

type ProfileTabId = "personal" | "skills" | "experience" | "hackathons" | "collaboration" | "security";

const PROFILE_TABS: readonly { id: ProfileTabId; label: string }[] = [
  { id: "personal", label: "Personal Information" },
  { id: "skills", label: "Skills & Interests" },
  { id: "experience", label: "Experience & Education" },
  { id: "hackathons", label: "Hackathon Journey" },
  { id: "collaboration", label: "Collaboration Preferences" },
  { id: "security", label: "Account & Security" },
];

interface ProfileClientProps {
  initialData: ProfilePageData;
}

export function ProfileClient({ initialData }: ProfileClientProps) {
  const [activeTab, setActiveTab] = React.useState<ProfileTabId>("hackathons");
  const [profile, setProfile] = React.useState<UserProfileRecord>(initialData.profile);
  const [skills, setSkills] = React.useState<UserSkill[]>(initialData.skills);
  const [interests, setInterests] = React.useState<string[]>(initialData.interests);
  const [isUploadingAvatar, setIsUploadingAvatar] = React.useState(false);
  const [avatarError, setAvatarError] = React.useState<string | null>(null);

  const completionPercent = computeProfileCompletion(profile, skills.length, interests.length);

  const mergeProfile = (patch: Partial<UserProfileRecord>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleUploadAvatar = async (file: File) => {
    setAvatarError(null);
    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/profile/avatar", { method: "POST", body: formData });
      const json = (await res.json()) as { data: { avatarUrl: string } | null; error: string | null };
      if (!res.ok || json.error || !json.data) {
        setAvatarError(json.error ?? "Unable to upload avatar.");
        return;
      }
      mergeProfile({ avatarUrl: json.data.avatarUrl });
    } catch {
      setAvatarError("Network error while uploading avatar.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <AppShell
      pageTitle="My Profile"
      userName={profile.fullName || "Builder"}
      userEmail={profile.email}
    >
      <div className="mx-auto max-w-[1320px] space-y-6">
        <ProfileHeader
          profile={profile}
          completionPercent={completionPercent}
          isUploadingAvatar={isUploadingAvatar}
          avatarError={avatarError}
          onUploadAvatar={handleUploadAvatar}
          onEditProfileClick={() => setActiveTab("personal")}
        />

        <ProfileActivityCard activity={initialData.activity} />

        <nav aria-label="Profile Sections" className="flex flex-wrap gap-2 border-b border-[#9BEBC7]/15 pb-3">
          {PROFILE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={cn(
                "min-h-[44px] rounded-xl px-4 text-sm font-medium transition-colors duration-150",
                activeTab === tab.id
                  ? "border border-[#62E6AE]/45 bg-[#101B16] text-[#62E6AE]"
                  : "border border-transparent text-[#A5B0AA] hover:bg-[#101B16]/70 hover:text-[#F4F5F2]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="hp-fade-up">
          {activeTab === "personal" && <PersonalInfoTab profile={profile} onSaved={mergeProfile} />}
          {activeTab === "skills" && (
            <SkillsInterestsTab
              initialSkills={skills}
              initialInterests={interests}
              onSaved={(nextSkills, nextInterests) => {
                setSkills(nextSkills);
                setInterests(nextInterests);
              }}
            />
          )}
          {activeTab === "experience" && <ExperienceEducationTab profile={profile} onSaved={mergeProfile} />}
          {activeTab === "hackathons" && (
            <HackathonJourneyTab
              participations={initialData.participations}
              achievements={initialData.achievements}
              preparations={initialData.preparations}
            />
          )}
          {activeTab === "collaboration" && <CollaborationTab profile={profile} onSaved={mergeProfile} />}
          {activeTab === "security" && (
            <AccountSecurityTab
              email={profile.email}
              isEmailVerified={profile.isEmailVerified}
              onEmailUpdated={(nextEmail) => mergeProfile({ email: nextEmail, isEmailVerified: false })}
            />
          )}
        </div>
      </div>
    </AppShell>
  );
}
