import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, FolderKanban, Users } from "lucide-react";
import type { OnboardingState } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

interface OnboardingEmptyStateProps {
  onboarding: OnboardingState;
}

export function OnboardingEmptyState({ onboarding }: OnboardingEmptyStateProps) {
  const steps = [
    {
      title: "Create your first project idea.",
      detail: "Generate or validate concepts inside Project Builder.",
      href: "/project-builder/idea-generator",
      isDone: onboarding.hasIdeaOrProject,
      icon: Compass,
    },
    {
      title: "Build your team.",
      detail: "Connect with teammates who complement your technical skills.",
      href: "/team-hub",
      isDone: onboarding.hasTeam,
      icon: Users,
    },
    {
      title: "Start developing your project.",
      detail: "Break milestones into tasks inside Project Workspace.",
      href: "/project-workspace",
      isDone: onboarding.hasActiveDevelopment,
      icon: FolderKanban,
    },
  ];

  if (onboarding.hasIdeaOrProject && onboarding.hasTeam && onboarding.hasActiveDevelopment) {
    return null;
  }

  return (
    <section
      aria-labelledby="onboarding-heading"
      className="hp-fade-up hp-stagger-2 rounded-2xl border border-accent-primary/25 bg-bg-secondary p-6"
    >
      <div className="mb-5 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent-primary">
          How HackPrep Works
        </p>
        <h2 id="onboarding-heading" className="text-xl font-bold text-text-main">
          Go from raw idea to hackathon submission in 4 simple steps.
        </h2>
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] font-medium text-text-secondary">
          <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5">1. Discover Idea</span>
          <span aria-hidden="true">→</span>
          <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5">2. Check Feasibility</span>
          <span aria-hidden="true">→</span>
          <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5">3. Build Blueprint</span>
          <span aria-hidden="true">→</span>
          <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5">4. Track &amp; Submit</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <Link
              key={step.title}
              href={step.href}
              style={{ animationDelay: `${idx * 65}ms` }}
              className={cn(
                "hp-fade-up hp-card-interactive group flex flex-col justify-between rounded-xl border bg-bg-card p-5",
                step.isDone
                  ? "border-accent-primary/50"
                  : "border-border-main"
              )}
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-accent-primary/30 bg-bg-secondary text-accent-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {step.isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-primary">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Completed
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-text-main">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">{step.detail}</p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary">
                {step.isDone ? "View step" : "Start here"}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
