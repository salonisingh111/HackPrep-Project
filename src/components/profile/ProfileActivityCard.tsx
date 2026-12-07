import type { ProfileActivitySummary } from "@/lib/profile/types";

interface ProfileActivityCardProps {
  activity: ProfileActivitySummary;
}

export function ProfileActivityCard({ activity }: ProfileActivityCardProps) {
  const items = [
    { label: "Projects Created", value: activity.projectsCreated },
    { label: "Teams Joined", value: activity.teamsJoined },
    { label: "Tasks Completed", value: activity.tasksCompleted },
    { label: "Hackathons Participated", value: activity.hackathonsParticipated },
    { label: "Achievements Earned", value: activity.achievementsEarned },
  ];

  return (
    <section
      aria-labelledby="profile-activity-heading"
      className="hp-fade-up hp-stagger-1 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/85 p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="profile-activity-heading" className="text-sm font-semibold uppercase tracking-wider text-[#9BEBC7]">
          My HackPrep Activity
        </h2>
        <span className="text-xs text-[#A5B0AA]">Derived from saved database records</span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#9BEBC7]/12 bg-[#0B1511]/85 px-4 py-3"
          >
            <p className="text-2xl font-bold text-[#F4F5F2]">{item.value}</p>
            <p className="mt-0.5 text-xs text-[#A5B0AA]">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
