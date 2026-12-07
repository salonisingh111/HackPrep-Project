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
      href: "/project-builder",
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
      className="hp-fade-up hp-stagger-2 rounded-2xl border border-[#62E6AE]/25 bg-[#0B1511]/90 p-6"
    >
      <div className="mb-5 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
          Getting Started
        </p>
        <h2 id="onboarding-heading" className="text-xl font-bold text-[#F4F5F2]">
          Your workspace starts here.
        </h2>
        <p className="text-sm text-[#A5B0AA]">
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
                "group flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150",
                step.isDone
                  ? "border-[#62E6AE]/45 bg-[#101B16]"
                  : "border-[#9BEBC7]/15 bg-[#101B16]/75 hover:border-[#62E6AE]/45 hover:bg-[#101B16]"
              )}
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#62E6AE]/30 bg-[#050B09] text-[#62E6AE]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {step.isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#62E6AE]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Completed
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-[#F4F5F2]">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A5B0AA]">{step.detail}</p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#62E6AE] group-hover:text-[#9BEBC7]">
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
