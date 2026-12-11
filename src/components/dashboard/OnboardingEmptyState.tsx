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
      <div className="mb-5 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">
          Getting Started
        </p>
        <h2 id="onboarding-heading" className="text-xl font-bold text-text-main">
          Your workspace starts here.
        </h2>
        <p className="text-sm text-text-secondary">
          Complete these real setup steps to launch your first hackathon project.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <Link
              key={step.title}
              href={step.href}
              className={cn(
                "group flex flex-col justify-between rounded-xl border bg-bg-card p-5 transition-colors duration-150",
                step.isDone
                  ? "border-accent-primary/50"
                  : "border-border-main hover:border-accent-primary/50 hover:bg-bg-elevated"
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

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary group-hover:text-accent-secondary">
                {step.isDone ? "View step" : "Open module"}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
