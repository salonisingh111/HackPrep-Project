"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileCode2,
  Rocket,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface JourneyStage {
  step: string;
  title: string;
  summary: string;
  moduleName: string;
  moduleHref: string;
  previewLabel: string;
  previewLines: readonly string[];
  icon: LucideIcon;
}

const JOURNEY_STAGES: readonly JourneyStage[] = [
  {
    step: "01",
    title: "Discover",
    summary: "Find or generate a project idea.",
    moduleName: "Project Builder",
    moduleHref: "/project-builder",
    previewLabel: "Illustrative Concept Output",
    previewLines: [
      "Problem scope: Campus energy & commute tracker",
      "Target users: Student clubs & dorm teams",
    ],
    icon: Compass,
  },
  {
    step: "02",
    title: "Plan",
    summary: "Analyze the idea and create a technical blueprint.",
    moduleName: "Project Builder",
    moduleHref: "/project-builder",
    previewLabel: "Illustrative Blueprint",
    previewLines: [
      "Core modules: Input Logger, Carbon API, Leaderboard",
      "Suggested stack: Next.js, TypeScript, Supabase",
    ],
    icon: FileCode2,
  },
  {
    step: "03",
    title: "Collaborate",
    summary: "Find teammates and organize responsibilities.",
    moduleName: "Team Hub",
    moduleHref: "/team-hub",
    previewLabel: "Illustrative Team Roles",
    previewLines: [
      "Role coverage: Frontend UI, Backend API, Design",
      "Skill match: Complementary roles aligned to blueprint",
    ],
    icon: Users,
  },
  {
    step: "04",
    title: "Explore",
    summary: "Discover APIs, tools, datasets and learning resources.",
    moduleName: "Resource Hub",
    moduleHref: "/resource-hub",
    previewLabel: "Illustrative Resource Collection",
    previewLines: [
      "References: Official SDK docs, APIs & open datasets",
      "Archive: Past winning project breakdowns",
    ],
    icon: BookOpen,
  },
  {
    step: "05",
    title: "Build",
    summary: "Manage tasks, milestones and submission preparation.",
    moduleName: "Project Workspace",
    moduleHref: "/project-workspace",
    previewLabel: "Illustrative Execution Board",
    previewLines: [
      "Milestones: Schema -> Core API -> Demo & Pitch",
      "Submission check: README, demo flow & repo links",
    ],
    icon: Rocket,
  },
];

export function JourneyPreview() {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const activeStage = JOURNEY_STAGES[activeIndex];
  const progressPercent = ((activeIndex + 1) / JOURNEY_STAGES.length) * 100;

  return (
    <div
      aria-label="Your Hackathon Journey interactive preview"
      className="rounded-2xl border border-[#9BEBC7]/20 bg-[#0B1511]/92 p-6 shadow-2xl backdrop-blur-md"
    >
      {/* Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9BEBC7]/12 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#62E6AE]">
            HackPrep Workflow
          </p>
          <h2 className="mt-0.5 text-lg font-semibold text-[#F4F5F2]">
            Your Hackathon Journey
          </h2>
        </div>
        <span className="rounded-full border border-[#9BEBC7]/15 bg-[#101B16] px-3 py-1 text-xs font-medium text-[#A5B0AA]">
          Illustrative Preview
        </span>
      </div>

      {/* Progress Line */}
      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#101B16]">
        <div
          className="h-full rounded-full bg-[#62E6AE] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Connected 5-Stage Interactive List */}
      <div role="tablist" aria-label="Journey stages" className="mt-4 space-y-2">
        {JOURNEY_STAGES.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = index === activeIndex;

          return (
            <button
              key={stage.step}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(index)}
              onMouseEnter={() => setActiveIndex(index)}
              className={cn(
                "flex min-h-[52px] w-full items-center gap-3.5 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150",
                isActive
                  ? "border-[#62E6AE]/45 bg-[#101B16]"
                  : "border-[#9BEBC7]/10 bg-[#050B09]/65 hover:border-[#9BEBC7]/25 hover:bg-[#101B16]/60"
              )}
            >
              <span
                className={cn(
                  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150",
                  isActive
                    ? "border-[#62E6AE]/50 bg-[#62E6AE]/15 text-[#62E6AE]"
                    : "border-[#9BEBC7]/15 bg-[#0B1511] text-[#A5B0AA]"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#62E6AE]">{stage.step}</span>
                  <span className="text-sm font-semibold text-[#F4F5F2]">{stage.title}</span>
                </div>
                <p className="truncate text-xs text-[#A5B0AA]">{stage.summary}</p>
              </div>

              <span
                className={cn(
                  "hidden rounded-md px-2 py-1 text-[11px] font-medium sm:inline-block",
                  isActive
                    ? "bg-[#050B09] text-[#9BEBC7]"
                    : "text-[#A5B0AA]/70"
                )}
              >
                {stage.moduleName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Stage Output Panel */}
      <div className="mt-4 rounded-xl border border-[#9BEBC7]/15 bg-[#050B09]/85 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#9BEBC7]">
            {activeStage.step} · {activeStage.previewLabel}
          </span>
          <Link
            href={activeStage.moduleHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#62E6AE] transition-colors duration-150 hover:text-[#9BEBC7]"
          >
            Open {activeStage.moduleName}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ul className="mt-2.5 space-y-1.5">
          {activeStage.previewLines.map((line) => (
            <li key={line} className="text-xs leading-relaxed text-[#A5B0AA]">
              • {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
