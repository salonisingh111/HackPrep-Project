"use client";

import * as React from "react";
import { countReviewedRequiredSections } from "@/lib/blueprint/mappers";
import {
  BLUEPRINT_REQUIRED_REVIEW_KEYS,
  BLUEPRINT_SECTION_KEYS,
  type BlueprintSectionKey,
  type BlueprintSectionStatusMap,
} from "@/lib/blueprint/types";
import { cn } from "@/lib/utils";

const SECTION_META: Record<BlueprintSectionKey, { domId: string; title: string }> = {
  stack: { domId: "bp-stack", title: "1. Stack" },
  architecture: { domId: "bp-architecture", title: "2. Architecture" },
  database: { domId: "bp-database", title: "3. Database" },
  apis: { domId: "bp-apis", title: "4. APIs" },
  roadmap: { domId: "bp-roadmap", title: "5. Roadmap" },
  team: { domId: "bp-team", title: "6. Team tasks" },
  structure: { domId: "bp-structure", title: "7. Project structure" },
  summary: { domId: "bp-summary", title: "8. Summary" },
};

interface BlueprintSectionIndexProps {
  sectionStatus: BlueprintSectionStatusMap;
  outdatedSections: BlueprintSectionKey[];
  hasUnverifiedApis: boolean;
  isSummaryUnlocked: boolean;
}

export function BlueprintSectionIndex({
  sectionStatus,
  outdatedSections,
  hasUnverifiedApis,
  isSummaryUnlocked,
}: BlueprintSectionIndexProps) {
  const [activeKey, setActiveKey] = React.useState<BlueprintSectionKey>("stack");
  const reviewedCount = countReviewedRequiredSections(sectionStatus);

  React.useEffect(() => {
    const els = BLUEPRINT_SECTION_KEYS.map((k) => document.getElementById(SECTION_META[k].domId)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!top) return;
        const found = BLUEPRINT_SECTION_KEYS.find((k) => SECTION_META[k].domId === top.target.id);
        if (found) setActiveKey(found);
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0.05 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const getBadgeText = (key: BlueprintSectionKey): { text: string; tone: "ok" | "warn" | "muted" } => {
    if (key === "summary" && !isSummaryUnlocked) return { text: "Locked until reviewed", tone: "muted" };
    if (outdatedSections.includes(key)) return { text: "Outdated", tone: "warn" };
    if (key === "apis" && hasUnverifiedApis && sectionStatus.apis === "not_reviewed") {
      return { text: "Needs verification", tone: "warn" };
    }
    const st = sectionStatus[key];
    if (st === "edited") return { text: "Edited", tone: "ok" };
    if (st === "reviewed") return { text: "Reviewed", tone: "ok" };
    return { text: "To review", tone: "muted" };
  };

  const jumpTo = (key: BlueprintSectionKey) => {
    const domId = SECTION_META[key].domId;
    document.getElementById(domId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${domId}`);
    setActiveKey(key);
  };

  return (
    <aside aria-label="Blueprint sections" className="lg:sticky lg:top-24 lg:self-start">
      <nav className="rounded-2xl border border-border-main bg-bg-card p-3 shadow-[var(--shadow-card)]">
        <p className="hidden px-2 pb-2 text-xs font-bold text-text-main lg:block">Blueprint sections</p>
        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {BLUEPRINT_SECTION_KEYS.map((key) => {
            const isActive = activeKey === key;
            const badge = getBadgeText(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => jumpTo(key)}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "flex min-h-[40px] shrink-0 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring lg:w-full",
                  isActive ? "bg-accent-soft font-semibold text-accent-primary" : "text-text-secondary hover:bg-bg-secondary hover:text-text-main"
                )}
              >
                <span className="truncate">{SECTION_META[key].title}</span>
                <span className={cn(
                  "shrink-0 text-[10px] font-medium",
                  badge.tone === "ok" && "text-emerald-600 dark:text-emerald-400",
                  badge.tone === "warn" && "text-warning-text",
                  badge.tone === "muted" && "text-text-muted"
                )}>
                  {badge.text}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 hidden border-t border-border-main pt-2.5 px-2 text-[11px] text-text-muted lg:block">
          {reviewedCount} of {BLUEPRINT_REQUIRED_REVIEW_KEYS.length} reviewed. Review every section to unlock approval.
        </p>
      </nav>
    </aside>
  );
}
