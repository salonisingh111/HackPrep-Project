const GUIDE_STEPS = [
  {
    step: "1",
    title: "Start by exploring project ideas",
    detail: "Choose a realistic problem scope that fits your hackathon timeline.",
  },
  {
    step: "2",
    title: "Understand the technical requirements",
    detail: "Outline the core screens, backend routes, and data storage you need.",
  },
  {
    step: "3",
    title: "Identify the skills needed",
    detail: "List which frontend, backend, design, or data skills your build requires.",
  },
  {
    step: "4",
    title: "Find teammates",
    detail: "Collaborate with builders whose skills complement yours in Team Hub.",
  },
  {
    step: "5",
    title: "Organize the project",
    detail: "Split milestones into clear tasks and track progress inside Project Workspace.",
  },
] as const;

export function StartingGuideSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)] rounded-2xl border border-[#9BEBC7]/15 bg-[#0B1511]/85 p-6 sm:p-10 backdrop-blur-md">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            Useful Starting Guide
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            How a Beginner Can Get Started
          </h2>
          <p className="text-base text-[#A5B0AA]">
            Follow this practical sequence when preparing for your first hackathon build.
          </p>
        </div>

        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {GUIDE_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-xl border border-[#9BEBC7]/15 bg-[#101B16]/90 p-5"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#62E6AE]/35 bg-[#050B09] text-xs font-bold text-[#62E6AE]">
                {item.step}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[#F4F5F2]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A5B0AA]">{item.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
