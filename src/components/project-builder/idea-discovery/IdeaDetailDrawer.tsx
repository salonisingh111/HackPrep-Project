"use client";

import * as React from "react";
import { ArrowRight, Bookmark, BookmarkCheck, Copy, FileDown, FolderPlus, SlidersHorizontal, X } from "lucide-react";
import { copyTextToClipboard, exportDiscoveryIdeaAsPdf, formatDiscoveryIdeaAsText } from "@/lib/idea-discovery/format";
import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { IdeaDetailSections } from "./IdeaDetailSections";

interface IdeaDetailDrawerProps {
  idea: DiscoveryIdea | null;
  domainLabel?: string;
  isSaved: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSave: () => void;
  onEditRequirements: () => void;
  onSendToValidator: () => void;
  onCreateWorkspace?: () => void;
}

export function IdeaDetailDrawer(props: IdeaDetailDrawerProps) {
  const [isCopied, setIsCopied] = React.useState(false);

  React.useEffect(() => {
    if (!props.idea) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") props.onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [props.idea, props.onClose]);

  if (!props.idea) return null;
  const idea = props.idea;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(formatDiscoveryIdeaAsText(idea, props.domainLabel));
    if (ok) {
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div onClick={props.onClose} className="fixed inset-0 bg-black/45 backdrop-blur-xs" aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={idea.title}
        className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-border-main bg-bg-card shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border-main px-6 py-5">
          <div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 font-medium text-accent-primary">
                {props.domainLabel || idea.domain || "Project"} · {idea.difficulty}
              </span>
              <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-text-secondary">
                {idea.estimatedTime}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-text-main">{idea.title}</h2>
          </div>
          <button
            type="button"
            aria-label="Close full details"
            onClick={props.onClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-text-main"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <IdeaDetailSections idea={idea} />

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-main bg-bg-secondary px-6 py-4">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="secondary" disabled={props.isSaving} onClick={props.onSave}>
              {props.isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {props.isSaving ? (props.isSaved ? "Removing" : "Saving") : props.isSaved ? "Saved" : "Save"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => void handleCopy()}>
              <Copy className="h-4 w-4" /> {isCopied ? "Copied" : "Copy"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => exportDiscoveryIdeaAsPdf(idea, props.domainLabel)}>
              <FileDown className="h-4 w-4" /> PDF
            </Button>
            {props.onCreateWorkspace && (
              <Button type="button" size="sm" variant="ghost" onClick={props.onCreateWorkspace}>
                <FolderPlus className="h-4 w-4" /> Workspace
              </Button>
            )}
            <Button type="button" size="sm" variant="ghost" onClick={props.onEditRequirements}>
              <SlidersHorizontal className="h-4 w-4" /> Edit
            </Button>
          </div>
          <Button type="button" size="sm" onClick={props.onSendToValidator}>
            Validate This Idea <ArrowRight className="h-4 w-4" />
          </Button>
        </footer>
      </aside>
    </div>
  );
}
