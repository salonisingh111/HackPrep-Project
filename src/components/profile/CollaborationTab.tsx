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
        body: JSON.stringify({
          section: "collaboration",
          isOpenToCollaboration: isOpenToCollab,
          preferredRoles: roles,
          preferredTeamSize: teamSize,
          preferredTechnologies,
          preferredDomains: domains,
          availability,
        }),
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
    <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#9BEBC7]/10 pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F4F5F2]">Collaboration Preferences</h2>
          <p className="text-xs text-[#A5B0AA]">Used by Team Hub for teammate matching.</p>
        </div>
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium text-[#F4F5F2]">
          <input type="checkbox" checked={isOpenToCollab} onChange={(e) => setIsOpenToCollab(e.target.checked)} className="h-4 w-4 accent-[#62E6AE]" />
          Open to Collaboration
        </label>
      </div>

      <div className="space-y-2">
        <Label>Preferred Team Roles</Label>
        <div className="flex flex-wrap gap-2">
          {PRESET_ROLES.map((role) => (
            <button key={role} type="button" onClick={() => toggleItem(roles, setRoles, role)} className={cn("min-h-[38px] rounded-full border px-3 text-xs font-medium transition-colors duration-150", roles.includes(role) ? "border-[#62E6AE] bg-[#62E6AE]/15 text-[#62E6AE]" : "border-[#9BEBC7]/15 bg-[#0B1511] text-[#A5B0AA] hover:text-[#F4F5F2]")}>
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="collab-size">Preferred Team Size</Label>
          <select id="collab-size" value={teamSize} onChange={(e) => setTeamSize(e.target.value)} className="h-11 w-full rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] px-3 text-sm text-[#F4F5F2]">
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
            <button key={domain} type="button" onClick={() => toggleItem(domains, setDomains, domain)} className={cn("min-h-[38px] rounded-full border px-3 text-xs font-medium transition-colors duration-150", domains.includes(domain) ? "border-[#62E6AE] bg-[#62E6AE]/15 text-[#62E6AE]" : "border-[#9BEBC7]/15 bg-[#0B1511] text-[#A5B0AA] hover:text-[#F4F5F2]")}>
              {domain}
            </button>
          ))}
        </div>
      </div>

      {errorMessage && <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-lg border border-[#62E6AE]/35 bg-[#0B1511] px-3 py-2 text-xs text-[#9BEBC7]">{successMessage}</p>}

      <Button type="submit" disabled={isSaving}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />}Save Collaboration Preferences</Button>
    </form>
  );
}
