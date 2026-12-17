"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionMeta {
  id: string;
  label: string;
}

export function ValidatorSectionIndex({ hasJudgingCriteria = false }: { hasJudgingCriteria?: boolean }) {
  const sections = React.useMemo<SectionMeta[]>(() => {
    const base: SectionMeta[] = [
      { id: "sec-idea-analysis", label: "1. Idea analysis" },
      { id: "sec-feasibility", label: "2. Feasibility assessment" },
      { id: "sec-features", label: "3. Feature prioritisation" },
      { id: "sec-skills", label: "4. Skill gap analysis" },
      { id: "sec-risks", label: "5. Risk analysis" },
      { id: "sec-recommendations", label: "6. Recommendations" },
    ];
    if (hasJudgingCriteria) base.push({ id: "sec-judging", label: "7. Judging criteria" });
    base.push({ id: "sec-build-plan", label: "Build plan" });
    return base;
  }, [hasJudgingCriteria]);

  const [activeId, setActiveId] = React.useState(sections[0].id);

  React.useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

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

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveId(id);
  };

  return (
    <aside aria-label="Report section index" className="lg:sticky lg:top-24 lg:self-start">
      <nav className="flex gap-1.5 overflow-x-auto rounded-2xl border border-border-main bg-bg-card p-2 shadow-[var(--shadow-card)] lg:flex-col lg:p-3">
        <p className="hidden px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-text-muted lg:block">
          Report Sections
        </p>
        {sections.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "min-h-[38px] shrink-0 rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring lg:w-full",
                isActive
                  ? "bg-accent-soft font-semibold text-accent-primary"
                  : "text-text-secondary hover:bg-bg-secondary hover:text-text-main"
              )}
            >
              {sec.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
