import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import type { DashboardArchiveRecord } from "@/lib/dashboard/types";
import { Button } from "@/components/ui/button";

interface HackathonArchivePreviewProps {
  records: DashboardArchiveRecord[];
}

export function HackathonArchivePreview({ records }: HackathonArchivePreviewProps) {
  if (records.length === 0) return null;

  return (
    <section aria-labelledby="archive-preview-heading" className="hp-fade-up hp-stagger-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="archive-preview-heading" className="text-xl font-bold text-text-main">
            Hackathon Archive Preview
          </h2>
          <p className="text-xs text-text-secondary">Verified winning projects from Resource Hub.</p>
        </div>

        <Button asChild variant="secondary" size="sm">
          <Link href="/resource-hub">
            View Archive
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {records.map((item) => (
          <article key={item.id} className="rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-accent-primary">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                {item.hackathonName}
                {item.organizer ? ` · ${item.organizer}` : ""}
              </span>
              <span>{item.year}</span>
            </div>
            <h3 className="text-base font-semibold text-text-main">{item.projectName}</h3>
            <p className="mt-1.5 line-clamp-2 text-xs text-text-secondary">{item.domain}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
