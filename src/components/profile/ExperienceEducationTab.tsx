"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import type { UserProfileRecord } from "@/lib/profile/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ExperienceEducationTabProps {
  profile: UserProfileRecord;
  onSaved: (updated: Partial<UserProfileRecord>) => void;
}

export function ExperienceEducationTab({ profile, onSaved }: ExperienceEducationTabProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const [experienceLevel, setExperienceLevel] = React.useState(profile.experienceLevel);
  const [previousProjects, setPreviousProjects] = React.useState(profile.previousProjects);
  const [previousHackathons, setPreviousHackathons] = React.useState(profile.previousHackathons);
  const [relevantAchievements, setRelevantAchievements] = React.useState(profile.relevantAchievements);
  const [college, setCollege] = React.useState(profile.college);
  const [degree, setDegree] = React.useState(profile.degree);
  const [graduationYear, setGraduationYear] = React.useState(profile.graduationYear);

  const handleCancel = () => {
    setExperienceLevel(profile.experienceLevel);
    setPreviousProjects(profile.previousProjects);
    setPreviousHackathons(profile.previousHackathons);
    setRelevantAchievements(profile.relevantAchievements);
    setCollege(profile.college);
    setDegree(profile.degree);
    setGraduationYear(profile.graduationYear);
    setIsEditing(false);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "experience",
          experienceLevel,
          previousProjects,
          previousHackathons,
          relevantAchievements,
          college,
          degree,
          graduationYear,
        }),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMessage(json.error ?? "Failed to update experience & education.");
        return;
      }
      onSaved({ experienceLevel, previousProjects, previousHackathons, relevantAchievements, college, degree, graduationYear });
      setSuccessMessage("Experience & education saved.");
      setIsEditing(false);
    } catch {
      setErrorMessage("Network error while saving experience & education.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#9BEBC7]/10 pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F4F5F2]">Experience & Education</h2>
          <p className="text-xs text-[#A5B0AA]">All background fields are optional.</p>
        </div>
        {!isEditing && <Button type="button" variant="secondary" size="sm" onClick={() => setIsEditing(true)}>Edit</Button>}
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-[#9BEBC7]">Experience</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="exp-level">Experience Level</Label>
            <select id="exp-level" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} disabled={!isEditing || isSaving} className="h-11 w-full rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] px-3 text-sm text-[#F4F5F2]">
              <option value="">Select level (optional)</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div className="space-y-1.5"><Label htmlFor="exp-hacks">Previous Hackathons</Label><Input id="exp-hacks" placeholder="Summary of past hackathons" value={previousHackathons} onChange={(e) => setPreviousHackathons(e.target.value)} disabled={!isEditing || isSaving} /></div>
          <div className="space-y-1.5 md:col-span-2"><Label htmlFor="exp-proj">Previous Projects</Label><textarea id="exp-proj" rows={2} value={previousProjects} onChange={(e) => setPreviousProjects(e.target.value)} disabled={!isEditing || isSaving} className="w-full rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] p-3 text-sm text-[#F4F5F2] disabled:opacity-60" /></div>
          <div className="space-y-1.5 md:col-span-2"><Label htmlFor="exp-ach">Relevant Achievements</Label><Input id="exp-ach" value={relevantAchievements} onChange={(e) => setRelevantAchievements(e.target.value)} disabled={!isEditing || isSaving} /></div>
        </div>
      </div>

      <div className="space-y-4 border-t border-[#9BEBC7]/10 pt-5">
        <h3 className="text-sm font-semibold text-[#9BEBC7]">Education</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5"><Label htmlFor="edu-college">College / University</Label><Input id="edu-college" value={college} onChange={(e) => setCollege(e.target.value)} disabled={!isEditing || isSaving} /></div>
          <div className="space-y-1.5"><Label htmlFor="edu-degree">Degree / Course</Label><Input id="edu-degree" value={degree} onChange={(e) => setDegree(e.target.value)} disabled={!isEditing || isSaving} /></div>
          <div className="space-y-1.5"><Label htmlFor="edu-grad">Graduation Year</Label><Input id="edu-grad" placeholder="e.g. 2027" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} disabled={!isEditing || isSaving} /></div>
        </div>
      </div>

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
