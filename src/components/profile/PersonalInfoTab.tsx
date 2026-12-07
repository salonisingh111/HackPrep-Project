"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import type { UserProfileRecord } from "@/lib/profile/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PersonalInfoTabProps {
  profile: UserProfileRecord;
  onSaved: (updated: Partial<UserProfileRecord>) => void;
}

export function PersonalInfoTab({ profile, onSaved }: PersonalInfoTabProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const [fullName, setFullName] = React.useState(profile.fullName);
  const [username, setUsername] = React.useState(profile.username);
  const [headline, setHeadline] = React.useState(profile.headline);
  const [location, setLocation] = React.useState(profile.location);
  const [bio, setBio] = React.useState(profile.bio);
  const [portfolioUrl, setPortfolioUrl] = React.useState(profile.portfolioUrl);
  const [githubUrl, setGithubUrl] = React.useState(profile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = React.useState(profile.linkedinUrl);
  const [isPublic, setIsPublic] = React.useState(profile.isPublic);

  const handleCancel = () => {
    setFullName(profile.fullName);
    setUsername(profile.username);
    setHeadline(profile.headline);
    setLocation(profile.location);
    setBio(profile.bio);
    setPortfolioUrl(profile.portfolioUrl);
    setGithubUrl(profile.githubUrl);
    setLinkedinUrl(profile.linkedinUrl);
    setIsPublic(profile.isPublic);
    setErrorMessage(null);
    setIsEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSaving(true);
    try {
      const payload = {
        section: "personal",
        fullName,
        username,
        headline,
        location,
        bio,
        portfolioUrl,
        githubUrl,
        linkedinUrl,
        isPublic,
        isOpenToCollaboration: profile.isOpenToCollaboration,
      };
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMessage(json.error ?? "Failed to update personal information.");
        return;
      }
      onSaved({ fullName, username, headline, location, bio, portfolioUrl, githubUrl, linkedinUrl, isPublic });
      setSuccessMessage("Personal information saved.");
      setIsEditing(false);
    } catch {
      setErrorMessage("Network error while saving personal information.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#9BEBC7]/10 pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F4F5F2]">Personal Information</h2>
          <p className="text-xs text-[#A5B0AA]">Identity, developer bio, and public portfolio links.</p>
        </div>
        {!isEditing && <Button type="button" variant="secondary" size="sm" onClick={() => setIsEditing(true)}>Edit</Button>}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="pf-fullname">Full Name</Label><Input id="pf-fullname" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={!isEditing || isSaving} required /></div>
        <div className="space-y-1.5"><Label htmlFor="pf-username">Username</Label><Input id="pf-username" placeholder="username" value={username} onChange={(e) => setUsername(e.target.value)} disabled={!isEditing || isSaving} /></div>
        <div className="space-y-1.5"><Label htmlFor="pf-email">Registered Email</Label><Input id="pf-email" value={profile.email} disabled /><p className="text-[11px] text-[#A5B0AA]">Update email in Account & Security.</p></div>
        <div className="space-y-1.5"><Label htmlFor="pf-location">Location</Label><Input id="pf-location" placeholder="City, Country" value={location} onChange={(e) => setLocation(e.target.value)} disabled={!isEditing || isSaving} /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="pf-headline">Professional Headline</Label><Input id="pf-headline" placeholder="Full-Stack Developer & Hackathon Builder" value={headline} onChange={(e) => setHeadline(e.target.value)} disabled={!isEditing || isSaving} /></div>
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="pf-bio">Bio</Label>
          <textarea id="pf-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} disabled={!isEditing || isSaving} className="w-full rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] p-3 text-sm text-[#F4F5F2] focus:border-[#62E6AE] focus:outline-none disabled:opacity-60" />
        </div>
        <div className="space-y-1.5"><Label htmlFor="pf-github">GitHub URL</Label><Input id="pf-github" type="url" placeholder="https://github.com/..." value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} disabled={!isEditing || isSaving} /></div>
        <div className="space-y-1.5"><Label htmlFor="pf-linkedin">LinkedIn URL</Label><Input id="pf-linkedin" type="url" placeholder="https://linkedin.com/in/..." value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} disabled={!isEditing || isSaving} /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="pf-portfolio">Portfolio URL</Label><Input id="pf-portfolio" type="url" placeholder="https://..." value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} disabled={!isEditing || isSaving} /></div>
      </div>

      <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-[#F4F5F2]">
        <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} disabled={!isEditing || isSaving} className="h-4 w-4 accent-[#62E6AE]" />
        Make profile visible to teammates inside HackPrep
      </label>

      {errorMessage && <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-lg border border-[#62E6AE]/35 bg-[#0B1511] px-3 py-2 text-xs text-[#9BEBC7]">{successMessage}</p>}

      {isEditing && (
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={isSaving}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />}Save Changes</Button>
          <Button type="button" variant="secondary" onClick={handleCancel} disabled={isSaving}>Cancel</Button>
        </div>
      )}
    </form>
  );
}
