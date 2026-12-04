const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Discover an idea",
    detail: "Choose a problem worth solving or refine an early concept into a clear hackathon scope.",
  },
  {
    number: "02",
    title: "Plan the technical approach",
    detail: "Break features into concrete components, data structures, and a realistic tech stack.",
  },
  {
    number: "03",
    title: "Find the right teammates",
    detail: "Identify missing skills and connect with collaborators across frontend, backend, and design.",
  },
  {
    number: "04",
    title: "Explore tools and resources",
    detail: "Find APIs, datasets, developer tools, and past winning architectures in Resource Hub.",
  },
  {
    number: "05",
    title: "Build and prepare the submission",
    detail: "Track tasks, milestones, documentation, and final demo readiness through delivery.",
  },
] as const;

export function WorkflowSection() {
  return (
    <section id="how-hackprep-works" className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-12 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            How HackPrep Works
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            From Your First Idea to Final Submission.
          </h2>
          <p className="text-base text-[#A5B0AA]">
            A practical five-step preparation flow designed to keep teams aligned before and during
            the build.
          </p>
        </div>

        <ol className="grid gap-6 border-l border-[#62E6AE]/30 pl-6 lg:grid-cols-5 lg:border-l-0 lg:border-t lg:pl-0 lg:pt-8">
          {WORKFLOW_STEPS.map((step) => (
            <li key={step.number} className="space-y-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#62E6AE]/40 bg-[#101B16] text-xs font-bold text-[#62E6AE]">
                {step.number}
              </span>
              <h3 className="text-base font-semibold text-[#F4F5F2]">{step.title}</h3>
              <p className="text-sm leading-relaxed text-[#A5B0AA]">{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
