import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Sparkles,
  Users,
} from "lucide-react";
import type { DashboardJourneyState } from "@/lib/dashboard/types";
import { buildJourneyStages, getNextStepGuidance } from "@/lib/dashboard/journey";
import { cn } from "@/lib/utils";

interface HackPrepJourneyProps {
  journey: DashboardJourneyState;
}

const STAGE_ICONS = { compass: Compass, users: Users, book: BookOpen, folder: FolderKanban } as const;

export function HackPrepJourney({ journey }: HackPrepJourneyProps) {
  const next = getNextStepGuidance(journey);
  const stages = buildJourneyStages(journey).map((s) => ({ ...s, icon: STAGE_ICONS[s.iconKey] }));

  return (
    <section aria-labelledby="hackprep-journey-heading" className="hp-fade-up hp-stagger-1 space-y-4 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="hackprep-journey-heading" className="text-lg font-bold text-text-main">Your Hackathon Journey</h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            From your first idea to a submission-ready project, everything you need in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-primary/30 bg-accent-soft px-3 py-1 text-[11px] font-semibold text-accent-primary">
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
            05. Dashboard — Central Control Hub
          </span>
          <Link href="/help?article=getting-started" className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-border-main bg-bg-secondary px-2.5 text-[11px] font-medium text-text-secondary hover:border-accent-primary/45 hover:text-text-main">
            <HelpCircle className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" /> User Guide
          </Link>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {stages.map((st, idx) => {
          const Icon = st.icon;
          return (
            <div key={st.num} className={cn("hp-card-interactive relative flex flex-col justify-between gap-3 rounded-xl border bg-bg-secondary/65 p-4", st.isDone ? "border-accent-primary/45" : "border-border-main")}>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-primary/25 bg-bg-card text-accent-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-border-main bg-bg-card px-2 py-0.5 text-[10px] font-bold text-text-secondary">
                    Step {st.num}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-text-main">{st.title}</h3>
                <p className="text-[11px] leading-relaxed text-text-secondary">{st.purpose}</p>
                {st.subLinks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 pt-1 text-[10px]">
                    {st.subLinks.map((sub, sIdx) => (
                      <span key={sub.href} className="inline-flex items-center gap-1">
                        <Link href={sub.href} className="rounded-md border border-border-main bg-bg-card px-1.5 py-0.5 font-medium text-text-main hover:border-accent-primary hover:text-accent-primary">
                          {sub.label}
                        </Link>
                        {sIdx < st.subLinks.length - 1 && <span aria-hidden="true" className="text-text-muted">→</span>}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <Link href={st.href} className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-primary hover:underline">
                {st.cta} <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
              {idx < stages.length - 1 && <span aria-hidden="true" className="hidden xl:inline-flex xl:absolute xl:-right-2.5 xl:top-1/2 xl:z-10 xl:-translate-y-1/2 xl:rounded-full xl:border xl:border-border-main xl:bg-bg-card xl:px-1 xl:text-[10px] xl:text-text-muted">→</span>}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-primary/25 bg-[var(--cyan-surface)]/55 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-primary px-2.5 py-0.5 text-[10px] font-bold text-accent-primary-fg">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> {next.badge}
          </span>
          <span className="font-medium text-text-main">{next.title}</span>
        </div>
        <Link href={next.href} className="inline-flex items-center gap-1 font-semibold text-accent-primary hover:underline">
          {next.ctaLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
