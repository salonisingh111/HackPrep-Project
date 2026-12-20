"use client";

import * as React from "react";
import { X } from "lucide-react";
import type { WorkspaceProjectStatus, WorkspaceProjectSummary, WorkspaceTeamSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface HackathonSettingsDrawerProps {
  isOpen: boolean;
  project: WorkspaceProjectSummary;
  teams: WorkspaceTeamSummary[];
  onClose: () => void;
  onSaved: () => void;
}

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

const COMMON_TIMEZONES = ["UTC", "Asia/Kolkata", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Berlin", "Asia/Singapore"];

export function HackathonSettingsDrawer({
  isOpen, project, teams, onClose, onSaved,
}: HackathonSettingsDrawerProps) {
  const [name, setName] = React.useState(project.name);
  const [hackathonName, setHackathonName] = React.useState(project.hackathonName ?? "");
  const [deadline, setDeadline] = React.useState(toDatetimeLocal(project.submissionDeadline));
  const [timezone, setTimezone] = React.useState(project.timezone || "UTC");
  const [teamId, setTeamId] = React.useState(project.teamId ?? "");
  const [status, setStatus] = React.useState<WorkspaceProjectStatus>(project.status);
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    setName(project.name);
    setHackathonName(project.hackathonName ?? "");
    setDeadline(toDatetimeLocal(project.submissionDeadline));
    setTimezone(project.timezone || "UTC");
    setTeamId(project.teamId ?? "");
    setStatus(project.status);
    setErrorMsg(null);
  }, [project, isOpen]);

  if (!isOpen) return null;

  const tzOptions = COMMON_TIMEZONES.includes(timezone) ? COMMON_TIMEZONES : [timezone, ...COMMON_TIMEZONES];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/workspace/v2/projects/${encodeURIComponent(project.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          hackathonName: hackathonName.trim() || null,
          submissionDeadline: deadline ? new Date(deadline).toISOString() : null,
          timezone: timezone.trim() || "UTC",
          teamId: teamId || null,
          status,
        }),
      });
      const json = (await res.json()) as { error: string | null };
      if (!res.ok || json.error) { setErrorMsg(json.error ?? "Failed to update settings."); return; }
      onSaved();
      onClose();
    } catch { setErrorMsg("Network error while saving settings."); }
    finally { setIsBusy(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="hack-settings-title" className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <form onSubmit={handleSave} className="flex h-full w-full max-w-md flex-col justify-between border-l border-border-main bg-bg-card p-6 shadow-2xl">
        <div className="space-y-4 overflow-y-auto pr-1">
          <div className="flex items-center justify-between border-b border-border-main pb-3">
            <h2 id="hack-settings-title" className="text-base font-bold text-text-main">Hackathon &amp; Project Settings</h2>
            <button type="button" aria-label="Close settings" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1"><label htmlFor="hs-name" className="font-semibold text-text-main">Project name *</label><Input id="hs-name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-1"><label htmlFor="hs-hack" className="font-semibold text-text-main">Hackathon name</label><Input id="hs-hack" value={hackathonName} onChange={(e) => setHackathonName(e.target.value)} placeholder="e.g. ETHGlobal / Smart India Hackathon" /></div>
            <div className="space-y-1"><label htmlFor="hs-due" className="font-semibold text-text-main">Submission deadline</label><Input id="hs-due" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
            <div className="space-y-1">
              <label htmlFor="hs-tz" className="font-semibold text-text-main">Time zone</label>
              <select id="hs-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
                {tzOptions.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="hs-team" className="font-semibold text-text-main">Linked Team Hub team</label>
              <select id="hs-team" value={teamId} onChange={(e) => setTeamId(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
                <option value="">Solo project</option>
                {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="hs-status" className="font-semibold text-text-main">Project status</label>
              <select id="hs-status" value={status} onChange={(e) => setStatus(e.target.value as WorkspaceProjectStatus)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
                <option value="active">Active</option>
                <option value="submitted">Submitted</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMsg}</p>}
        </div>

        <div className="flex justify-end gap-2 border-t border-border-main pt-4">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={isBusy || name.trim().length < 2}>{isBusy ? "Saving..." : "Save settings"}</Button>
        </div>
      </form>
    </div>
  );
}
