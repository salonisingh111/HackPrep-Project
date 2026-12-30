import type { DashboardJourneyState } from "@/lib/dashboard/types";

export const BUILDER_SUBS = [
  { label: "Idea Discovery", href: "/project-builder/idea-generator" },
  { label: "Project Validator", href: "/project-builder/validator" },
  { label: "Technical Blueprint", href: "/project-builder/blueprint" },
] as const;

export function getNextStepGuidance(journey: DashboardJourneyState): {
  badge: string;
  title: string;
  ctaLabel: string;
  href: string;
} {
  if (journey.hasSubmissionReady) {
    return { badge: "Submission check", title: "Review your project checklist before final submission.", ctaLabel: "Open Workspace", href: "/project-workspace" };
  }
  if (journey.hasWorkspaceProject) {
    return { badge: "In development", title: "Track tasks, milestones, and docs in Project Workspace.", ctaLabel: "Open Project Workspace", href: "/project-workspace" };
  }
  if (journey.hasApprovedBlueprint) {
    return { badge: "Ready to build", title: "Your blueprint is approved. Form a team or launch Project Workspace.", ctaLabel: "Open Project Workspace", href: "/project-workspace" };
  }
  if (journey.hasBlueprint) {
    return { badge: "Blueprint drafted", title: "Review and approve your Technical Blueprint to unlock Workspace import.", ctaLabel: "Open Technical Blueprint", href: "/project-builder/blueprint" };
  }
  if (journey.hasValidation) {
    return { badge: "Validation done", title: "Turn your validated idea into an architecture and build roadmap.", ctaLabel: "Continue to Blueprint", href: "/project-builder/blueprint" };
  }
  if (journey.hasSavedIdea) {
    return { badge: "Idea saved", title: "Check feasibility, MVP scope, and risks in Project Validator.", ctaLabel: "Validate Idea", href: "/project-builder/validator" };
  }
  return { badge: "Start here", title: "No project yet. Generate or enter an idea in Idea Discovery.", ctaLabel: "Start Idea Discovery", href: "/project-builder/idea-generator" };
}

export function buildJourneyStages(journey: DashboardJourneyState) {
  return [
    {
      num: "01",
      title: "Project Builder — Plan",
      purpose: "Discover ideas, test feasibility, and create an approved technical blueprint.",
      href: "/project-builder/idea-generator",
      cta: "Open Builder",
      iconKey: "compass" as const,
      isDone: journey.hasApprovedBlueprint,
      subLinks: BUILDER_SUBS,
    },
    {
      num: "02",
      title: "Team Hub — Connect",
      purpose: "Create a team, discover builders by skill, and manage invitations.",
      href: "/team-hub",
      cta: "Open Team Hub",
      iconKey: "users" as const,
      isDone: journey.hasTeam,
      subLinks: [],
    },
    {
      num: "03",
      title: "Resource Hub — Explore",
      purpose: "Research APIs, tools, datasets, and past hackathon winners.",
      href: "/resource-hub",
      cta: "Explore Resources",
      iconKey: "book" as const,
      isDone: false,
      subLinks: [],
    },
    {
      num: "04",
      title: "Project Workspace — Build",
      purpose: "Organize tasks, milestones, documentation, and submission readiness.",
      href: "/project-workspace",
      cta: "Open Workspace",
      iconKey: "folder" as const,
      isDone: journey.hasWorkspaceProject,
      subLinks: [],
    },
  ] as const;
}
