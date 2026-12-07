import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import type { DashboardArchiveRecord } from "@/lib/dashboard/types";
import { Button } from "@/components/ui/button";

interface HackathonArchivePreviewProps {
  records: DashboardArchiveRecord[];
}

export function HackathonArchivePreview({ records }: HackathonArchivePreviewProps) {
  if (records.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="archive-preview-heading" className="hp-fade-up hp-stagger-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="archive-preview-heading" className="text-xl font-bold text-[#F4F5F2]">
            Hackathon Archive Preview
          </h2>
          <p className="text-xs text-[#A5B0AA]">Verified winning projects from Resource Hub.</p>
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
          <article
            key={item.id}
            className="rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/85 p-6"
          >
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#62E6AE]">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                {item.hackathonName}
                {item.organizer ? ` · ${item.organizer}` : ""}
              </span>
              <span>{item.year}</span>
            </div>
            <h3 className="text-base font-semibold text-[#F4F5F2]">{item.projectName}</h3>
            <p className="mt-1.5 line-clamp-2 text-xs text-[#A5B0AA]">{item.domain}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
