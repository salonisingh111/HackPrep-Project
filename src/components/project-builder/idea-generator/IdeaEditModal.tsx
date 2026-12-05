"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import type { SavedIdeaRecord } from "@/lib/project-builder/idea-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface IdeaEditModalProps {
  idea: SavedIdeaRecord | null;
  isOpen: boolean;
  isSaving: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (updates: {
    id: string;
    title: string;
    tagline: string;
    problemStatement: string;
    proposedSolution: string;
    mvp: string;
  }) => Promise<void>;
}

export function IdeaEditModal({
  idea,
  isOpen,
  isSaving,
  onOpenChange,
  onSubmit,
}: IdeaEditModalProps) {
  const [title, setTitle] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [problemStatement, setProblemStatement] = React.useState("");
  const [proposedSolution, setProposedSolution] = React.useState("");
  const [mvp, setMvp] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!idea) return;
    setTitle(idea.title);
    setTagline(idea.tagline);
    setProblemStatement(idea.problemStatement);
    setProposedSolution(idea.proposedSolution);
    setMvp(idea.mvp);
    setErrorMessage(null);
  }, [idea]);

  if (!idea) return null;

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !problemStatement.trim() || !proposedSolution.trim()) {
      setErrorMessage("Title, problem statement, and solution are required.");
      return;
    }
    setErrorMessage(null);
    await onSubmit({
      id: idea.id,
      title: title.trim(),
      tagline: tagline.trim(),
      problemStatement: problemStatement.trim(),
      proposedSolution: proposedSolution.trim(),
      mvp: mvp.trim(),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Saved Idea</DialogTitle>
          <DialogDescription>Refine your saved concept details in Supabase.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-idea-title">Project Title</Label>
            <Input
              id="edit-idea-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSaving}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-idea-tagline">Short Tagline</Label>
            <Input
              id="edit-idea-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-idea-problem">Problem Statement</Label>
            <textarea
              id="edit-idea-problem"
              rows={2}
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] p-3 text-sm text-[#F4F5F2] focus:border-[#62E6AE] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-idea-solution">Proposed Solution</Label>
            <textarea
              id="edit-idea-solution"
              rows={2}
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] p-3 text-sm text-[#F4F5F2] focus:border-[#62E6AE] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-idea-mvp">Suggested MVP</Label>
            <textarea
              id="edit-idea-mvp"
              rows={2}
              value={mvp}
              onChange={(e) => setMvp(e.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] p-3 text-sm text-[#F4F5F2] focus:border-[#62E6AE] focus:outline-none"
            />
          </div>

          {errorMessage && (
            <p role="alert" className="text-xs text-rose-300">
              {errorMessage}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSaving ? "Updating..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
