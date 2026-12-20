"use client";

import * as React from "react";
import { ArrowRight, Bookmark, BookmarkCheck, Check, Copy, Eye, FileDown, RefreshCw, Scale, Sparkles } from "lucide-react";
import { copyTextToClipboard, exportDiscoveryIdeaAsPdf, formatDiscoveryIdeaAsText } from "@/lib/idea-discovery/format";
import type { DiscoveryIdea } from "@/lib/idea-discovery/types";
import { cn } from "@/lib/utils";

interface IdeaCardActionsProps {
  idea: DiscoveryIdea;
  domainLabel?: string;
  isSaved: boolean;
  isSaving: boolean;
  isCompared: boolean;
  isBusyAction: boolean;
  onViewDetails: () => void;
  onSave: () => void;
  onToggleCompare: () => void;
  onMoreLikeThis: () => void;
  onReplace: () => void;
  onSendToValidator: () => void;
}

export function IdeaCardActions(props: IdeaCardActionsProps) {
  const [isCopied, setIsCopied] = React.useState(false);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(formatDiscoveryIdeaAsText(props.idea, props.domainLabel));
    if (ok) {
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="mt-5 space-y-2 border-t border-border-main pt-4">
      <div className="grid grid-cols-4 gap-1.5">
        <button type="button" onClick={props.onViewDetails} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-secondary px-1.5 text-[11px] font-medium text-text-main hover:border-accent-primary/45">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Details
        </button>
        <button
          type="button"
          disabled={props.isSaving}
          onClick={props.onSave}
          title={props.isSaved ? "Click to remove from saved ideas" : "Save idea"}
          className={cn(
            "inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-1.5 text-[11px] font-medium",
            props.isSaved ? "border-accent-primary/40 bg-accent-soft text-accent-primary hover:opacity-90" : "border-border-main bg-bg-secondary text-text-main hover:border-accent-primary/45"
          )}
        >
          {props.isSaved ? <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />}
          {props.isSaving ? (props.isSaved ? "Removing" : "Saving") : props.isSaved ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          aria-pressed={props.isCompared}
          onClick={props.onToggleCompare}
          className={cn(
            "inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-1.5 text-[11px] font-medium",
            props.isCompared ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-main hover:border-accent-primary/45"
          )}
        >
          {props.isCompared ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Scale className="h-3.5 w-3.5" aria-hidden="true" />}
          Compare
        </button>
        <button type="button" onClick={() => void handleCopy()} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-secondary px-1.5 text-[11px] font-medium text-text-main hover:border-accent-primary/45">
          <Copy className="h-3.5 w-3.5" aria-hidden="true" /> {isCopied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <button type="button" disabled={props.isBusyAction} onClick={props.onMoreLikeThis} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-card px-2 text-[11px] font-medium text-text-main hover:border-accent-primary/45 disabled:opacity-60">
          <Sparkles className={cn("h-3.5 w-3.5 text-accent-primary", props.isBusyAction && "animate-pulse")} aria-hidden="true" /> More like this
        </button>
        <button type="button" disabled={props.isBusyAction} onClick={props.onReplace} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-card px-2 text-[11px] font-medium text-text-main hover:border-accent-primary/45 disabled:opacity-60">
          <RefreshCw className={cn("h-3.5 w-3.5", props.isBusyAction && "animate-spin")} aria-hidden="true" /> Replace
        </button>
        <button type="button" onClick={() => exportDiscoveryIdeaAsPdf(props.idea, props.domainLabel)} className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-border-main bg-bg-card px-2 text-[11px] font-medium text-text-main hover:border-accent-primary/45">
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Export PDF
        </button>
      </div>

      <button
        type="button"
        onClick={props.onSendToValidator}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-accent-primary px-3 text-xs font-semibold text-accent-primary-fg transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        Validate This Idea <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
