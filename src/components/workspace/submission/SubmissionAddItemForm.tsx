"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SUBMISSION_GROUPS, type SubmissionGroup } from "./submission-utils";

interface SubmissionAddItemFormProps {
  isOwner: boolean;
  isLocked: boolean;
  onAddItem: (input: { groupName: SubmissionGroup; title: string; required: boolean; requiresLink: boolean }) => Promise<boolean>;
}

export function SubmissionAddItemForm({ isOwner, isLocked, onAddItem }: SubmissionAddItemFormProps) {
  const [groupName, setGroupName] = React.useState<SubmissionGroup>("Code and demo");
  const [title, setTitle] = React.useState("");
  const [required, setRequired] = React.useState(false);
  const [requiresLink, setRequiresLink] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);

  if (!isOwner || isLocked) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    setIsBusy(true);
    const ok = await onAddItem({ groupName, title: title.trim(), required, requiresLink });
    setIsBusy(false);
    if (ok) {
      setTitle("");
      setRequired(false);
      setRequiresLink(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-border-main bg-bg-card p-4 text-xs shadow-[var(--shadow-card)]">
      <select aria-label="Checklist group" value={groupName} onChange={(e) => setGroupName(e.target.value as SubmissionGroup)} className="min-h-[42px] rounded-lg border border-border-main bg-input-bg px-3 text-xs text-text-main">
        {SUBMISSION_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
      </select>
      <div className="min-w-[200px] flex-1">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add custom checklist item..." aria-label="Custom checklist item title" />
      </div>
      <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 px-2 text-text-main">
        <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} className="h-4 w-4 accent-accent-primary" /> Required
      </label>
      <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 px-2 text-text-main">
        <input type="checkbox" checked={requiresLink} onChange={(e) => setRequiresLink(e.target.checked)} className="h-4 w-4 accent-accent-primary" /> Needs URL
      </label>
      <Button type="submit" size="sm" disabled={isBusy || title.trim().length < 2}>
        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {isBusy ? "Adding..." : "Add item"}
      </Button>
    </form>
  );
}
