"use client";

import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContextualHelpLink } from "@/components/ui/ContextualHelpLink";
import { cn } from "@/lib/utils";

interface ValidatorPageHeaderProps {
  activeTab: "new" | "saved";
  savedCount: number;
  onSelectTab: (tab: "new" | "saved") => void;
  onOpenImport: () => void;
  onNewProject: () => void;
}

export function ValidatorPageHeader({
  activeTab,
  savedCount,
  onSelectTab,
  onOpenImport,
  onNewProject,
}: ValidatorPageHeaderProps) {
  return (
    <header className="hp-report-enter flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
      <div>
        <h1 className="text-2xl font-bold text-text-main sm:text-3xl">
          Project <span className="hp-gradient-text">Validator</span>
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Test an idea against your real constraints before you build it.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex rounded-xl border border-border-main bg-bg-secondary p-1" role="tablist">
          {[
            { id: "new" as const, label: "New validation" },
            { id: "saved" as const, label: `Saved reports (${savedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={cn(
                "min-h-[38px] rounded-lg px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                activeTab === tab.id ? "bg-bg-card text-accent-primary shadow-xs" : "text-text-secondary hover:text-text-main"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Button type="button" variant="secondary" size="sm" onClick={onOpenImport}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Import from Idea Discovery
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onNewProject}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New project idea
        </Button>
        <ContextualHelpLink articleId="project-validator" label="Guide" />
      </div>
    </header>
  );
}
