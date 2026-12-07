import { Award, CalendarClock, Flag, Trophy } from "lucide-react";
import type { HackathonJourneyStats } from "@/lib/profile/types";

interface HackathonStatsStripProps {
  stats: HackathonJourneyStats;
}

export function HackathonStatsStrip({ stats }: HackathonStatsStripProps) {
  const cards = [
    { label: "Hackathons Participated", value: stats.participatedCount, icon: Flag },
    { label: "Hackathons Won", value: stats.wonCount, icon: Trophy },
    { label: "Awards & Positions", value: stats.awardsCount, icon: Award },
    { label: "Currently Preparing", value: stats.preparingCount, icon: CalendarClock },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-[#9BEBC7]/15 bg-[#0B1511]/90 p-4 transition-colors duration-150 hover:border-[#62E6AE]/40"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#A5B0AA]">{card.label}</span>
              <Icon className="h-4 w-4 text-[#62E6AE]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#F4F5F2]">{card.value}</p>
          </div>
        );
      })}
    </div>
  );
}
