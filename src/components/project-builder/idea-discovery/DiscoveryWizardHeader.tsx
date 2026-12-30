"use client";

import { AlertCircle, CheckCircle2, Cloud, RefreshCw, RotateCcw } from "lucide-react";
import { ContextualHelpLink } from "@/components/ui/ContextualHelpLink";
import { cn } from "@/lib/utils";

export type DraftSaveStatus = "idle" | "saving" | "saved" | "error";

interface DiscoveryWizardHeaderProps {
  activeTab: "wizard" | "saved" | "history";
  savedCount: number;
  historyCount: number;
  draftStatus: DraftSaveStatus;
  onSelectTab: (tab: "wizard" | "saved" | "history") => void;
  onRetryDraftSave: () => void;
  onReset: () => void;
}

export function DiscoveryWizardHeader({
  activeTab,
  savedCount,
  historyCount,
  draftStatus,
  onSelectTab,
  onRetryDraftSave,
  onReset,
}: DiscoveryWizardHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 border-b border-border-main pb-5 lg:flex-row lg:items-end">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">
            Discover Your <span className="hp-gradient-text">Next Project</span>
          </h1>
          {draftStatus === "saving" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
              <Cloud className="h-3 w-3 animate-pulse text-accent-primary" aria-hidden="true" />
              Saving...
            </span>
          )}
          {draftStatus === "saved" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-primary">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Saved
            </span>
          )}
          {draftStatus === "error" && (
            <button
              type="button"
              onClick={onRetryDraftSave}
              className="inline-flex items-center gap-1 rounded-full border border-danger-border bg-danger-bg px-2.5 py-0.5 text-[11px] font-medium text-danger-text hover:opacity-90"
            >
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
              Save failed · Retry
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Find meaningful project opportunities and turn real-world problems into realistic solutions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap rounded-xl border border-border-main bg-bg-secondary p-1" role="tablist">
          {[
            { id: "wizard" as const, label: "Discovery Wizard" },
            { id: "saved" as const, label: `Saved ideas (${savedCount})` },
            { id: "history" as const, label: `Recent (${historyCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={cn(
                "min-h-[38px] rounded-lg px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                activeTab === tab.id
                  ? "bg-bg-card text-accent-primary shadow-xs"
                  : "text-text-secondary hover:text-text-main"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "wizard" && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border-main bg-bg-card px-3 text-xs font-medium text-text-secondary transition-colors duration-150 hover:border-accent-primary/45 hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
        {draftStatus === "error" && (
          <button
            type="button"
            onClick={onRetryDraftSave}
            aria-label="Retry saving draft"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border-main bg-bg-card px-3 text-xs font-medium text-text-main"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
        <ContextualHelpLink articleId="idea-discovery" label="Guide" />
      </div>
    </header>
  );
}
