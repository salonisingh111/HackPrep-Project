"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import type { ProjectStatus } from "@/lib/dashboard/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ProjectStatusTab = "all" | ProjectStatus;

const TABS: readonly { id: ProjectStatusTab; label: string }[] = [
  { id: "all", label: "All Statuses" },
  { id: "Planning", label: "Planning" },
  { id: "Team Formation", label: "Team Formation" },
  { id: "Development", label: "Development" },
  { id: "Submission Ready", label: "Submission Ready" },
];

interface ProjectsTableToolbarProps {
  activeTab: ProjectStatusTab;
  searchQuery: string;
  onSelectTab: (tab: ProjectStatusTab) => void;
  onSearchChange: (value: string) => void;
}

export function ProjectsTableToolbar({
  activeTab,
  searchQuery,
  onSelectTab,
  onSearchChange,
}: ProjectsTableToolbarProps) {
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-divider lg:flex-row lg:items-center">
      <div
        role="tablist"
        aria-label="Filter projects by status"
        className="flex gap-5 overflow-x-auto"
      >
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectTab(tab.id)}
              className={cn(
                "min-h-[44px] shrink-0 border-b-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected
                  ? "border-text-main font-semibold text-text-main"
                  : "border-transparent text-text-secondary hover:text-text-main"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 pb-2 lg:pb-1">
        <div className="relative flex-1 sm:w-56">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search projects or tasks"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-9 w-full rounded-lg border border-border-main bg-input-bg pl-8 pr-3 text-xs text-text-main placeholder:text-text-muted transition-colors duration-150 focus:border-text-main focus:outline-none"
          />
        </div>

        <Button asChild variant="secondary" size="sm" className="h-9 min-h-[36px] px-3 text-xs">
          <Link href="/project-workspace">View All</Link>
        </Button>
      </div>
    </div>
  );
}
