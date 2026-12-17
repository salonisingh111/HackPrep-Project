"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface InlineSkillEditorProps {
  existingSkills: string[];
  onSaveSkills: (skills: string[]) => void;
}

export function InlineSkillEditor({ existingSkills, onSaveSkills }: InlineSkillEditorProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [draftSkills, setDraftSkills] = React.useState<string[]>(existingSkills);
  const [text, setText] = React.useState("");

  React.useEffect(() => {
    setDraftSkills(existingSkills);
  }, [existingSkills]);

  const addTag = () => {
    const clean = text.trim();
    if (!clean) return;
    if (!draftSkills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setDraftSkills((prev) => [...prev, clean]);
    }
    setText("");
  };

  if (!isOpen) {
    return (
      <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs">
        <p className="font-medium text-text-main">Team skills were not entered</p>
        <p className="mt-1 text-text-secondary">
          Required skills are shown above, but missing skills stay unassessed until you list what your team knows.
        </p>
        <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => setIsOpen(true)}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add your team skills
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-accent-primary/35 bg-bg-secondary/60 p-3.5 text-xs">
      <p className="font-semibold text-text-main">Add your team skills</p>
      <div className="flex gap-2">
        <Input
          placeholder="Type skill (e.g. React) and press Enter"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
        />
        <Button type="button" variant="secondary" size="sm" onClick={addTag} disabled={!text.trim()}>
          Add
        </Button>
      </div>
      {draftSkills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {draftSkills.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-[11px] text-text-main">
              {s}
              <button type="button" aria-label={`Remove ${s}`} onClick={() => setDraftSkills((p) => p.filter((x) => x !== s))}>
                <X className="h-3 w-3 text-text-muted hover:text-danger-text" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={draftSkills.length === 0}
          onClick={() => {
            onSaveSkills(draftSkills);
            setIsOpen(false);
          }}
        >
          Save skills &amp; enable Revalidate
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
