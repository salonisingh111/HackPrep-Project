"use client";

import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiscoveryWizardHeaderProps {
  activeTab: "wizard" | "saved";
  savedCount: number;
  onSelectTab: (tab: "wizard" | "saved") => void;
  onReset: () => void;
}

export function DiscoveryWizardHeader({
  activeTab,
  savedCount,
  onSelectTab,
  onReset,
}: DiscoveryWizardHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 border-b border-border-main pb-5 md:flex-row md:items-end">
      <div>
        <h1 className="text-2xl font-bold text-text-main sm:text-3xl">
          Discover Your Next Project
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Find meaningful project opportunities and turn real-world problems into innovative solutions.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex rounded-xl border border-border-main bg-bg-secondary p-1"
          role="tablist"
        >
          {(["wizard", "saved"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => onSelectTab(tab)}
              className={cn(
                "min-h-[38px] rounded-lg px-3.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                activeTab === tab
                  ? "bg-bg-card text-accent-primary shadow-xs"
                  : "text-text-secondary hover:text-text-main"
              )}
            >
              {tab === "wizard" ? "Discovery Wizard" : `Saved ideas (${savedCount})`}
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
      </div>
    </header>
  );
}
