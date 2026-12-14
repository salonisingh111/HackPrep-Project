"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const REPORT_SECTIONS = [
  { id: "fix-checklist", label: "Fix checklist" },
  { id: "sec-idea-analysis", label: "1. Idea analysis" },
  { id: "sec-feasibility", label: "2. Feasibility" },
  { id: "sec-features", label: "3. Features & MVP" },
  { id: "sec-skills", label: "4. Skill gap" },
  { id: "sec-risks", label: "5. Risk analysis" },
  { id: "sec-recommendations", label: "6. Recommendations" },
  { id: "sec-build-plan", label: "2-Week build plan" },
] as const;

export function ValidatorSectionIndex() {
  const [activeId, setActiveId] = React.useState<string>(REPORT_SECTIONS[0].id);

  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 }
    );

    for (const sec of REPORT_SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const jumpTo = (id: string) => {
    setActiveId(id);
    const target = document.getElementById(id);
    if (target) {
      const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: isReduced ? "auto" : "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <aside className="min-w-0">
      <nav
        aria-label="Report sections"
        className="lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:border-border-main lg:bg-bg-card lg:p-3 lg:shadow-[var(--shadow-card)]"
      >
        <p className="mb-2 hidden px-2.5 text-[11px] font-bold uppercase tracking-wider text-text-muted lg:block">
          Report Index
        </p>

        <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
          {REPORT_SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <li key={sec.id} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  onClick={() => jumpTo(sec.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "flex min-h-[44px] w-full items-center whitespace-nowrap rounded-xl px-3 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring active:scale-[0.97]",
                    isActive
                      ? "border border-accent-primary/40 bg-accent-soft font-semibold text-accent-primary"
                      : "border border-border-main bg-bg-card text-text-secondary hover:border-accent-primary/35 hover:text-text-main lg:border-transparent"
                  )}
                >
                  {sec.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
