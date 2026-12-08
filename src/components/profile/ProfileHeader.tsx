"use client";

import * as React from "react";
import { Camera, Edit3, Eye, EyeOff, Github, Globe, Linkedin, Loader2, MapPin, Users } from "lucide-react";
import type { UserProfileRecord } from "@/lib/profile/types";
import { Button } from "@/components/ui/button";

interface ProfileHeaderProps {
  profile: UserProfileRecord;
  completionPercent: number;
  isUploadingAvatar: boolean;
  avatarError: string | null;
  onUploadAvatar: (file: File) => void;
  onEditProfileClick: () => void;
}

export function ProfileHeader({
  profile,
  completionPercent,
  isUploadingAvatar,
  avatarError,
  onUploadAvatar,
  onEditProfileClick,
}: ProfileHeaderProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const initials = (profile.fullName || profile.email || "H").slice(0, 2).toUpperCase();

  return (
    <section className="hp-fade-up rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="relative shrink-0">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-accent-primary/35 bg-bg-secondary text-xl font-bold text-accent-primary">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatarUrl} alt={profile.fullName || "Profile avatar"} className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (selected) onUploadAvatar(selected);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              aria-label="Change profile picture"
              className="absolute -bottom-2 -right-2 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-accent-primary/45 bg-bg-main text-accent-primary transition-colors duration-150 hover:bg-bg-elevated"
            >
              {isUploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-text-main">{profile.fullName || "HackPrep Builder"}</h1>
              {profile.username && <span className="text-sm text-accent-secondary">@{profile.username}</span>}
              <span className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs text-text-secondary">
                {profile.isPublic ? <Eye className="h-3 w-3 text-accent-primary" /> : <EyeOff className="h-3 w-3" />}
                {profile.isPublic ? "Public Profile" : "Private Profile"}
              </span>
              {profile.isOpenToCollaboration && (
                <span className="inline-flex items-center gap-1 rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-primary">
                  <Users className="h-3 w-3" /> Open to Collaboration
                </span>
              )}
            </div>

            {profile.headline && <p className="text-sm font-medium text-accent-secondary">{profile.headline}</p>}
            <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
              {profile.bio || "Add a short bio to introduce your skills and hackathon interests."}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-text-secondary">
              {profile.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-accent-primary" /> {profile.location}
                </span>
              )}
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[36px] items-center gap-1 hover:text-accent-primary">
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[36px] items-center gap-1 hover:text-accent-primary">
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                </a>
              )}
              {profile.portfolioUrl && (
                <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[36px] items-center gap-1 hover:text-accent-primary">
                  <Globe className="h-3.5 w-3.5" /> Portfolio
                </a>
              )}
            </div>
            {avatarError && <p role="alert" className="text-xs text-danger-text">{avatarError}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:min-w-[220px]">
          <Button type="button" variant="secondary" onClick={onEditProfileClick}>
            <Edit3 className="h-4 w-4" aria-hidden="true" /> Edit Profile
          </Button>
          <div className="rounded-xl border border-border-main bg-bg-secondary p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-text-secondary">Profile Completion</span>
              <span className="font-semibold text-accent-primary">{completionPercent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-bg-main">
              <div className="h-full rounded-full bg-accent-primary transition-all duration-300" style={{ width: `${completionPercent}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
