"use client";

import * as React from "react";
import Link from "next/link";
import { WORKSPACE_TABS, WORKSPACE_TAB_LABELS, type WorkspaceTab } from "@/lib/workspace/types";
import { cn } from "@/lib/utils";

interface WorkspaceTabBarProps {
  projectId: string;
  activeTab: WorkspaceTab;
}

export function WorkspaceTabBar({ projectId, activeTab }: WorkspaceTabBarProps) {
  const linkRefs = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const activeIdx = Math.max(0, WORKSPACE_TABS.indexOf(activeTab));

  const onKeyDown = (idx: number, e: React.KeyboardEvent<HTMLAnchorElement>) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % WORKSPACE_TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + WORKSPACE_TABS.length) % WORKSPACE_TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = WORKSPACE_TABS.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      linkRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <nav
      aria-label="Project Workspace Sections"
      className="relative overflow-x-auto border-b border-border-main"
    >
      <div className="relative grid min-w-[540px] grid-cols-6">
        {WORKSPACE_TABS.map((tab, idx) => {
          const isActive = tab === activeTab;
          return (
            <Link
              key={tab}
              ref={(el) => { linkRefs.current[idx] = el; }}
              href={`/workspace/${encodeURIComponent(projectId)}/${tab}`}
              aria-current={isActive ? "page" : undefined}
              onKeyDown={(e) => onKeyDown(idx, e)}
              className={cn(
                "flex min-h-[44px] items-center justify-center px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isActive ? "text-accent-primary" : "text-text-secondary hover:text-text-main"
              )}
            >
              {WORKSPACE_TAB_LABELS[tab]}
            </Link>
          );
        })}
        <span
          aria-hidden="true"
          className="hp-tab-indicator pointer-events-none absolute bottom-0 left-0 h-0.5 w-1/6 rounded-full bg-accent-primary"
          style={{ transform: `translate3d(${activeIdx * 100}%, 0, 0)` }}
        />
      </div>
    </nav>
  );
}
