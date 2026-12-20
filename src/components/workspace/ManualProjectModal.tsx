"use client";

import * as React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { WorkspaceTeamSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ManualProjectModalProps {
  isOpen: boolean;
  teams: WorkspaceTeamSummary[];
  onClose: () => void;
  onCreated: (projectId: string) => void;
}

export function ManualProjectModal({ isOpen, teams, onClose, onCreated }: ManualProjectModalProps) {
  const [name, setName] = React.useState("");
  const [teamId, setTeamId] = React.useState("");
  const [hackathonName, setHackathonName] = React.useState("");
  const [deadline, setDeadline] = React.useState("");
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) { setErrorMsg("Project name must be at least 2 characters."); return; }
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          teamId: teamId || null,
          hackathonName: hackathonName.trim() || null,
          submissionDeadline: deadline ? new Date(deadline).toISOString() : null,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        }),
      });
      const json = (await res.json()) as { data?: { projectId?: string }; error: string | null };
      if (!res.ok || json.error || !json.data?.projectId) {
        setErrorMsg(json.error ?? "Failed to create project.");
        return;
      }
      onCreated(json.data.projectId);
    } catch {
      setErrorMsg("Network error while creating project.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="manual-proj-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 id="manual-proj-title" className="text-base font-bold text-text-main">Create project manually</h2>
          <button type="button" aria-label="Close modal" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label htmlFor="man-name" className="font-semibold text-text-main">Project name *</label>
            <Input id="man-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Campus Energy Saver" required />
          </div>
          <div className="space-y-1">
            <label htmlFor="man-team" className="font-semibold text-text-main">Team Hub team (optional)</label>
            <select id="man-team" value={teamId} onChange={(e) => setTeamId(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
              <option value="">Solo project</option>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.members.length} members)</option>)}
            </select>
            {!teamId && <Link href="/team-hub" className="inline-block text-[11px] text-accent-primary hover:underline">Find teammates in Team Hub</Link>}
          </div>
          <div className="space-y-1">
            <label htmlFor="man-hack" className="font-semibold text-text-main">Hackathon name</label>
            <Input id="man-hack" value={hackathonName} onChange={(e) => setHackathonName(e.target.value)} placeholder="Optional" />
          </div>
          <div className="space-y-1">
            <label htmlFor="man-due" className="font-semibold text-text-main">Submission deadline</label>
            <Input id="man-due" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
        </div>

        {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMsg}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={isBusy || name.trim().length < 2}>
            {isBusy ? "Creating..." : "Create Project"}
          </Button>
        </div>
      </form>
    </div>
  );
}
