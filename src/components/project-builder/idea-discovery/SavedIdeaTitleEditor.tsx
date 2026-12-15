"use client";

import * as React from "react";
import { Check, Pencil, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SavedIdeaTitleEditorProps {
  originalTitle: string;
  customTitle: string | null;
  onSaveRename: (nextTitle: string) => Promise<boolean>;
}

export function SavedIdeaTitleEditor({
  originalTitle,
  customTitle,
  onSaveRename,
}: SavedIdeaTitleEditorProps) {
  const displayTitle = customTitle || originalTitle;
  const [isEditing, setIsEditing] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState(displayTitle);
  const [isSaving, setIsSaving] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draftTitle.trim().length < 2) return;
    setIsSaving(true);
    const ok = await onSaveRename(draftTitle.trim());
    setIsSaving(false);
    if (ok) setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <Input
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          aria-label="Rename saved idea"
          className="h-9 text-sm"
        />
        <button type="submit" disabled={isSaving} aria-label="Confirm rename" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-primary text-accent-primary-fg">
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => { setIsEditing(false); setDraftTitle(displayTitle); }}
          aria-label="Cancel rename"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-main text-text-secondary"
        >
          <X className="h-4 w-4" />
        </button>
      </form>
    );
  }

  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <h3 className="text-base font-bold text-text-main">{displayTitle}</h3>
        {customTitle && customTitle !== originalTitle && (
          <p className="text-[11px] text-text-muted">Original: {originalTitle}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => { setDraftTitle(displayTitle); setIsEditing(true); }}
        aria-label={`Rename ${displayTitle}`}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-bg-secondary hover:text-text-main"
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
