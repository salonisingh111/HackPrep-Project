"use client";

import * as React from "react";
import { AlertTriangle, Layers, Loader2, X } from "lucide-react";
import type { ImportableBlueprintSummary, WorkspaceTeamSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BlueprintPickerList } from "./hub/BlueprintPickerList";

interface ImportBlueprintModalProps {
  isOpen: boolean;
  initialBlueprintId?: string;
  blueprints: ImportableBlueprintSummary[];
  teams: WorkspaceTeamSummary[];
  onClose: () => void;
  onImportStart: (title: string) => void;
  onImportFail: (msg: string) => void;
  onImported: (projectId: string) => void;
}

export function ImportBlueprintModal({
  isOpen, initialBlueprintId, blueprints, teams, onClose, onImportStart, onImportFail, onImported,
}: ImportBlueprintModalProps) {
  const approvedBlueprints = React.useMemo(() => blueprints.filter((b) => b.status === "approved"), [blueprints]);
  const [blueprintId, setBlueprintId] = React.useState(initialBlueprintId || approvedBlueprints[0]?.id || "");
  const [teamId, setTeamId] = React.useState("");
  const [hackathonName, setHackathonName] = React.useState("");
  const [deadline, setDeadline] = React.useState("");
  const [roleAssignments, setRoleAssignments] = React.useState<Record<string, string | null>>({});
  const [allowDuplicate, setAllowDuplicate] = React.useState(false);
  const [dupProjectId, setDupProjectId] = React.useState<string | null>(null);
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const inFlightRef = React.useRef(false);

  React.useEffect(() => {
    if (!isOpen) return;
    if (initialBlueprintId && approvedBlueprints.some((b) => b.id === initialBlueprintId)) setBlueprintId(initialBlueprintId);
    else if (!approvedBlueprints.some((b) => b.id === blueprintId)) setBlueprintId(approvedBlueprints[0]?.id || "");
    setErrorMsg(null);
  }, [isOpen, initialBlueprintId, blueprintId, approvedBlueprints]);

  const selectedBp = approvedBlueprints.find((b) => b.id === blueprintId) ?? null;
  const selectedTeam = teams.find((t) => t.id === teamId) ?? null;

  React.useEffect(() => {
    if (!selectedBp) return;
    setAllowDuplicate(false);
    setDupProjectId(selectedBp.existingActiveProjectId);
    setRoleAssignments({});
  }, [selectedBp]);

  if (!isOpen) return null;

  const submitImport = async (forceDuplicate = false) => {
    if (!selectedBp || inFlightRef.current) return;
    inFlightRef.current = true;
    setIsBusy(true); setErrorMsg(null);
    onImportStart(`Importing "${selectedBp.projectName}" into Project Workspace...`);
    try {
      const res = await fetch("/api/workspace/v2/import-blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blueprintId: selectedBp.id, teamId: teamId || null, name: selectedBp.projectName,
          hackathonName: hackathonName.trim() || null, submissionDeadline: deadline ? new Date(deadline).toISOString() : null,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", allowDuplicate: forceDuplicate || allowDuplicate, roleAssignments,
        }),
      });
      const json = (await res.json()) as { data?: { projectId?: string; existingProjectId?: string }; error: string | null };
      if (res.status === 409) {
        const msg = json.error ?? "A workspace project already exists for this blueprint revision.";
        setDupProjectId(json.data?.existingProjectId ?? "existing"); setErrorMsg(msg); onImportFail(msg); return;
      }
      if (!res.ok || json.error || !json.data?.projectId) {
        const msg = json.error ?? "Unable to import blueprint right now. Please try again.";
        setErrorMsg(msg); onImportFail(msg); return;
      }
      onImported(json.data.projectId);
    } catch {
      const msg = "Network error while importing blueprint. Please retry."; setErrorMsg(msg); onImportFail(msg);
    } finally { inFlightRef.current = false; setIsBusy(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="import-bp-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="hp-modal-pop max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent-primary/30 bg-accent-soft text-accent-primary"><Layers className="h-4 w-4" aria-hidden="true" /></span>
            <div>
              <h2 id="import-bp-title" className="text-base font-bold text-text-main">Import a Blueprint</h2>
              <p className="text-[11px] text-text-secondary">Choose an approved Technical Blueprint to turn into tasks.</p>
            </div>
          </div>
          <button type="button" aria-label="Close modal" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>

        <BlueprintPickerList blueprints={blueprints} selectedId={blueprintId} onSelect={setBlueprintId} />

        {selectedBp && (
          <div className="space-y-3 border-t border-border-main pt-3 text-xs">
            <div className="space-y-1">
              <label htmlFor="imp-team" className="font-semibold text-text-main">Team (optional)</label>
              <select id="imp-team" value={teamId} onChange={(e) => setTeamId(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
                <option value="">Working solo (just me)</option>
                {teams.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.members.length} members)</option>)}
              </select>
            </div>
            {selectedBp.roleLabels.length > 0 && selectedTeam && (
              <div className="space-y-2 rounded-xl border border-border-main bg-bg-secondary/60 p-3">
                <p className="font-semibold text-text-main">Assign blueprint roles</p>
                {selectedBp.roleLabels.map((role) => (
                  <div key={role} className="flex items-center justify-between gap-2">
                    <span className="text-text-secondary">{role}</span>
                    <select aria-label={`Assign ${role}`} value={roleAssignments[role] ?? ""} onChange={(e) => setRoleAssignments((p) => ({ ...p, [role]: e.target.value || null }))} className="min-h-[38px] rounded-lg border border-border-main bg-input-bg px-2 text-text-main">
                      <option value="">Unassigned</option>
                      {selectedTeam.members.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><label htmlFor="imp-hack" className="font-semibold text-text-main">Hackathon (optional)</label><Input id="imp-hack" value={hackathonName} onChange={(e) => setHackathonName(e.target.value)} placeholder="Hackathon name" /></div>
              <div className="space-y-1"><label htmlFor="imp-due" className="font-semibold text-text-main">Submission deadline (optional)</label><Input id="imp-due" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
            </div>
            {(dupProjectId || errorMsg) && (
              <div role="alert" className="space-y-2 rounded-xl border border-warning-border bg-warning-bg p-3 text-warning-text">
                <p className="flex items-center gap-1.5 font-semibold"><AlertTriangle className="h-4 w-4 shrink-0" /> {errorMsg || "A workspace project already exists for this revision."}</p>
                {dupProjectId && <label className="flex cursor-pointer items-center gap-2 text-[11px]"><input type="checkbox" checked={allowDuplicate} onChange={(e) => setAllowDuplicate(e.target.checked)} className="h-4 w-4 accent-accent-primary" /> Create another project copy</label>}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={onClose} disabled={isBusy}>Cancel</Button>
              <Button type="button" size="sm" disabled={isBusy || (Boolean(dupProjectId) && !allowDuplicate)} onClick={() => void submitImport()} className="active:scale-[0.97]">
                {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {isBusy ? "Creating workspace..." : "Import Blueprint"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
