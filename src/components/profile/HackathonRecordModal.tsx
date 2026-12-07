"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import type { AchievementPosition, HackathonMode, HackathonRecordType, PreparationStatus } from "@/lib/profile/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { HackathonModalFields } from "./HackathonModalFields";

export interface HackathonModalInitial {
  id?: string;
  recordType: HackathonRecordType;
  hackathonName: string;
  organizer: string;
  year: number;
  mode: HackathonMode;
  domain: string;
  teamName: string;
  participationStatus: string;
  projectName: string;
  achievement: string;
  position: AchievementPosition;
  description: string;
  proofUrl: string;
  eventDate: string;
  preparationStatus: PreparationStatus;
  teamStatus: string;
  projectIdeaStatus: string;
  officialUrl: string;
}

interface HackathonRecordModalProps {
  isOpen: boolean;
  initial: HackathonModalInitial | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

export function HackathonRecordModal({ isOpen, initial, onOpenChange, onSaved }: HackathonRecordModalProps) {
  const [form, setForm] = React.useState<HackathonModalInitial>({
    recordType: "participation",
    hackathonName: "",
    organizer: "",
    year: new Date().getFullYear(),
    mode: "Online",
    domain: "",
    teamName: "",
    participationStatus: "Completed",
    projectName: "",
    achievement: "Participated without an award",
    position: "1st Place",
    description: "",
    proofUrl: "",
    eventDate: "",
    preparationStatus: "Researching",
    teamStatus: "Looking for teammates",
    projectIdeaStatus: "Exploring ideas",
    officialUrl: "",
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (initial) {
      setForm(initial);
      setErrorMessage(null);
    }
  }, [initial]);

  const setField = <K extends keyof HackathonModalInitial>(key: K, value: HackathonModalInitial[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSaving(true);
    try {
      const endpoint = form.id ? `/api/profile/hackathons/${encodeURIComponent(form.id)}` : "/api/profile/hackathons";
      const res = await fetch(endpoint, {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMessage(json.error ?? "Failed to save hackathon record.");
        return;
      }
      onOpenChange(false);
      onSaved();
    } catch {
      setErrorMessage("Network error while saving hackathon record.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{form.id ? "Edit Hackathon Record" : "Add Hackathon"}</DialogTitle>
          <DialogDescription>Save confirmed participation, award, or active preparation entries.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!form.id && (
            <div className="space-y-1.5">
              <Label htmlFor="hk-type">Record Type</Label>
              <select id="hk-type" value={form.recordType} onChange={(e) => setField("recordType", e.target.value as HackathonRecordType)} className="h-11 w-full rounded-lg border border-[#9BEBC7]/20 bg-[#050B09] px-3 text-sm text-[#F4F5F2]">
                <option value="participation">Participated</option>
                <option value="achievement">Achievement</option>
                <option value="preparation">Currently Preparing</option>
              </select>
            </div>
          )}

          <HackathonModalFields form={form} onChange={setField} />

          {errorMessage && <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">{errorMessage}</p>}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={isSaving}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />}Save Record</Button>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
