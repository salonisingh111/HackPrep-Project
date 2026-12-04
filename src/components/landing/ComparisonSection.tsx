const COMPARISONS = [
  {
    aspect: "Planning",
    unorganized: "Scattered notes across docs, chats, and browser tabs.",
    structured: "Organized project planning around one shared blueprint.",
  },
  {
    aspect: "Tech Stack",
    unorganized: "Random technology selection without checking feasibility.",
    structured: "Clear technical blueprint aligned to scope and timeline.",
  },
  {
    aspect: "Team Roles",
    unorganized: "Unclear responsibilities and overlapping work.",
    structured: "Organized team collaboration by complementary skills.",
  },
  {
    aspect: "Execution",
    unorganized: "Untracked work leading to last-minute submission stress.",
    structured: "Structured task, milestone, and submission tracking.",
  },
] as const;

export function ComparisonSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            Why Structure Matters
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            A Better Way to Prepare
          </h2>
          <p className="text-base text-[#A5B0AA]">
            Replace ad-hoc preparation with a repeatable workflow built around how hackathon teams
            actually ship.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/85">
          <div className="hidden grid-cols-12 border-b border-[#9BEBC7]/12 bg-[#0B1511] px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#A5B0AA] md:grid">
            <div className="col-span-2">Stage</div>
            <div className="col-span-5">Unorganized Preparation</div>
            <div className="col-span-5 text-[#62E6AE]">Structured HackPrep Workflow</div>
          </div>

          <div className="divide-y divide-[#9BEBC7]/10">
            {COMPARISONS.map((row) => (
              <div
                key={row.aspect}
                className="grid gap-3 px-6 py-5 md:grid-cols-12 md:items-center md:gap-6"
              >
                <div className="text-sm font-semibold text-[#F4F5F2] md:col-span-2">
                  {row.aspect}
                </div>
                <div className="text-sm text-[#A5B0AA] md:col-span-5">{row.unorganized}</div>
                <div className="text-sm font-medium text-[#9BEBC7] md:col-span-5">
                  {row.structured}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
