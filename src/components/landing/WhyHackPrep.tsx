import { CheckCircle2 } from "lucide-react";

const BENEFITS = [
  {
    title: "One organized platform for hackathon preparation",
    detail: "Keep ideas, team roles, reference links, and build checklists in a single structured system.",
  },
  {
    title: "Better project planning",
    detail: "Break concepts into technical blueprints and realistic milestones before writing code.",
  },
  {
    title: "Easier teammate discovery",
    detail: "Match with collaborators based on complementary skills instead of last-minute guesswork.",
  },
  {
    title: "Access to developer resources",
    detail: "Browse curated APIs, tools, datasets, and learning guides from one central hub.",
  },
  {
    title: "Learning from previous winning projects",
    detail: "Study verified hackathon archive entries to understand problem framing and architecture.",
  },
  {
    title: "Structured project development and submission preparation",
    detail: "Track tasks, milestones, documentation, and final submission readiness together.",
  },
] as const;

export function WhyHackPrep() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            Practical Benefits
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            Why HackPrep?
          </h2>
          <p className="text-base text-[#A5B0AA]">
            Designed to remove preparation friction so teams can spend more time building.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/85 p-6 backdrop-blur-sm"
            >
              <CheckCircle2 className="mb-4 h-5 w-5 text-[#62E6AE]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#F4F5F2]">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">{benefit.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
