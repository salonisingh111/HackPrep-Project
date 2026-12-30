"use client";

import * as React from "react";
import { FolderPlus, Loader2, X } from "lucide-react";
import type { WorkspaceTeamSummary } from "@/lib/workspace/types";
import { parseTeamSelection } from "@/lib/workspace/team-presets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceTeamSelect } from "./hub/WorkspaceTeamSelect";

interface ManualProjectModalProps {
  isOpen: boolean;
  teams: WorkspaceTeamSummary[];
  onClose: () => void;
  onCreated: (projectId: string) => void;
}

export function ManualProjectModal({ isOpen, teams, onClose, onCreated }: ManualProjectModalProps) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [teamSelection, setTeamSelection] = React.useState("");
  const [customTeamName, setCustomTeamName] = React.useState("");
  const [hackathonName, setHackathonName] = React.useState("");
  const [deadline, setDeadline] = React.useState("");
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const inFlightRef = React.useRef(false);

  if (!isOpen) return null;
  const isCustomInvalid = teamSelection === "preset:custom" && customTeamName.trim().length < 2;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;
    if (name.trim().length < 2) { setErrorMsg("Project name must be at least 2 characters."); return; }
    if (description.trim().length < 10) { setErrorMsg("Please enter a short project description (at least 10 characters)."); return; }
    if (isCustomInvalid) { setErrorMsg("New team name must be at least 2 characters."); return; }
    const { teamId, teamPreset } = parseTeamSelection(teamSelection);
    inFlightRef.current = true;
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/workspace/v2/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          teamId,
          teamPreset,
          customTeamName: teamPreset === "custom" ? customTeamName.trim() : null,
          hackathonName: hackathonName.trim() || null,
          submissionDeadline: deadline ? new Date(deadline).toISOString() : null,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        }),
      });
      const json = (await res.json()) as { data?: { projectId?: string }; error: string | null };
      if (!res.ok || json.error || !json.data?.projectId) {
        setErrorMsg(json.error ?? "Unable to create workspace project right now.");
        return;
      }
      onCreated(json.data.projectId);
    } catch {
      setErrorMsg("Network error while creating project. Check your connection and retry.");
    } finally {
      inFlightRef.current = false;
      setIsBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="manual-proj-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <form onSubmit={handleSubmit} noValidate className="hp-modal-pop max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent-primary/30 bg-accent-soft text-accent-primary">
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="manual-proj-title" className="text-base font-bold text-text-main">Start from Scratch</h2>
              <p className="text-[11px] text-text-secondary">Create an empty project workspace and set up tasks yourself.</p>
            </div>
          </div>
          <button type="button" aria-label="Close modal" onClick={onClose} disabled={isBusy} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label htmlFor="man-name" className="font-semibold text-text-main">Project name *</label>
            <Input id="man-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Smart Grocery Billing" required disabled={isBusy} />
          </div>

          <div className="space-y-1">
            <label htmlFor="man-desc" className="font-semibold text-text-main">Short project description *</label>
            <textarea
              id="man-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize the problem you are solving and your core MVP goal..."
              disabled={isBusy}
              required
              className="flex w-full rounded-lg border border-border-main bg-input-bg p-3 text-xs text-text-main placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-focus-ring"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1"><label htmlFor="man-hack" className="font-semibold text-text-main">Hackathon (optional)</label><Input id="man-hack" value={hackathonName} onChange={(e) => setHackathonName(e.target.value)} placeholder="e.g. HackMIT 2026" disabled={isBusy} /></div>
            <div className="space-y-1"><label htmlFor="man-due" className="font-semibold text-text-main">Submission deadline (optional)</label><Input id="man-due" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} disabled={isBusy} /></div>
          </div>

          <WorkspaceTeamSelect id="man-team" label="Team" value={teamSelection} customTeamName={customTeamName} teams={teams} isDisabled={isBusy} onChangeSelection={setTeamSelection} onChangeCustomTeamName={setCustomTeamName} />
        </div>

        {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMsg}</p>}

        <div className="flex justify-end gap-2 border-t border-border-main pt-3">
          <Button type="button" variant="secondary" size="sm" onClick={onClose} disabled={isBusy}>Cancel</Button>
          <Button type="submit" size="sm" disabled={isBusy} className="active:scale-[0.97]">
            {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {isBusy ? "Creating project..." : "Create project"}
          </Button>
        </div>
      </form>
    </div>
  );
}
