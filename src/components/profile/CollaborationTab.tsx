"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import type { UserProfileRecord } from "@/lib/profile/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PRESET_INTERESTS, PRESET_ROLES, TEAM_SIZE_OPTIONS } from "./profile-constants";

interface CollaborationTabProps {
  profile: UserProfileRecord;
  onSaved: (updated: Partial<UserProfileRecord>) => void;
}

export function CollaborationTab({ profile, onSaved }: CollaborationTabProps) {
  const [isOpenToCollab, setIsOpenToCollab] = React.useState(profile.isOpenToCollaboration);
  const [roles, setRoles] = React.useState<string[]>(profile.preferredRoles);
  const [teamSize, setTeamSize] = React.useState(profile.preferredTeamSize);
  const [technologiesText, setTechnologiesText] = React.useState(profile.preferredTechnologies.join(", "));
  const [domains, setDomains] = React.useState<string[]>(profile.preferredDomains);
  const [availability, setAvailability] = React.useState(profile.availability);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const toggleItem = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    const preferredTechnologies = technologiesText.split(",").map((s) => s.trim()).filter(Boolean);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "collaboration", isOpenToCollaboration: isOpenToCollab, preferredRoles: roles, preferredTeamSize: teamSize, preferredTechnologies, preferredDomains: domains, availability }),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMessage(json.error ?? "Failed to save collaboration preferences.");
        return;
      }
      onSaved({ isOpenToCollaboration: isOpenToCollab, preferredRoles: roles, preferredTeamSize: teamSize, preferredTechnologies, preferredDomains: domains, availability });
      setSuccessMessage("Collaboration preferences saved for Team Hub.");
    } catch {
      setErrorMessage("Network error while saving collaboration preferences.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-bold text-text-main">Collaboration Preferences</h2>
          <p className="text-xs text-text-secondary">Used by Team Hub for teammate matching.</p>
        </div>
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium text-text-main">
          <input type="checkbox" checked={isOpenToCollab} onChange={(e) => setIsOpenToCollab(e.target.checked)} className="h-4 w-4 accent-accent-primary" />
          Open to Collaboration
        </label>
      </div>

      <div className="space-y-2">
        <Label>Preferred Team Roles</Label>
        <div className="flex flex-wrap gap-2">
          {PRESET_ROLES.map((role) => (
            <button key={role} type="button" onClick={() => toggleItem(roles, setRoles, role)} className={cn("min-h-[38px] rounded-full border px-3 text-xs font-medium transition-colors duration-150", roles.includes(role) ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="collab-size">Preferred Team Size</Label>
          <select id="collab-size" value={teamSize} onChange={(e) => setTeamSize(e.target.value)} className="h-11 w-full rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main">
            <option value="">Select team size</option>
            {TEAM_SIZE_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
        <div className="space-y-1.5"><Label htmlFor="collab-avail">Availability</Label><Input id="collab-avail" placeholder="e.g. Weekends, 24-48h hackathons" value={availability} onChange={(e) => setAvailability(e.target.value)} /></div>
        <div className="space-y-1.5 md:col-span-2"><Label htmlFor="collab-tech">Preferred Technologies (comma-separated)</Label><Input id="collab-tech" placeholder="Next.js, Python, PostgreSQL" value={technologiesText} onChange={(e) => setTechnologiesText(e.target.value)} /></div>
      </div>

      <div className="space-y-2">
        <Label>Preferred Project Domains</Label>
        <div className="flex flex-wrap gap-2">
          {PRESET_INTERESTS.map((domain) => (
            <button key={domain} type="button" onClick={() => toggleItem(domains, setDomains, domain)} className={cn("min-h-[38px] rounded-full border px-3 text-xs font-medium transition-colors duration-150", domains.includes(domain) ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>
              {domain}
            </button>
          ))}
        </div>
      </div>

      {errorMessage && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-lg border border-accent-primary/35 bg-accent-soft px-3 py-2 text-xs text-text-main">{successMessage}</p>}

      <Button type="submit" disabled={isSaving}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />}Save Collaboration Preferences</Button>
    </form>
  );
}
