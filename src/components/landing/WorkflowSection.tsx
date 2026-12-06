import { BookOpen, Compass, FolderCheck, Lightbulb, Users, type LucideIcon } from "lucide-react";

interface WorkflowStep {
  number: string;
  title: string;
  detail: string;
  icon: LucideIcon;
}

const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    number: "01",
    title: "Discover an Idea",
    detail: "Find an idea or bring your own project concept.",
    icon: Lightbulb,
  },
  {
    number: "02",
    title: "Plan Your Project",
    detail: "Analyze feasibility and generate a technical blueprint.",
    icon: Compass,
  },
  {
    number: "03",
    title: "Build Your Team",
    detail: "Find suitable teammates based on skills and interests.",
    icon: Users,
  },
  {
    number: "04",
    title: "Explore Resources",
    detail: "Discover APIs, datasets, tools and useful documentation.",
    icon: BookOpen,
  },
  {
    number: "05",
    title: "Develop and Submit",
    detail: "Manage tasks, milestones, documentation and submission preparation.",
    icon: FolderCheck,
  },
];

export function WorkflowSection() {
  return (
    <section id="how-hackprep-works" className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-12 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            How HackPrep Works
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            Your Hackathon Journey, Organized.
          </h2>
          <p className="text-base text-[#A5B0AA]">
            Move step by step from an open hackathon prompt to a documented, demo-ready project.
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-0 bottom-0 w-px bg-gradient-to-b from-[#62E6AE]/60 via-[#9BEBC7]/35 to-transparent lg:left-8 lg:right-8 lg:top-6 lg:bottom-auto lg:h-px lg:w-auto lg:bg-gradient-to-r"
          />
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-8 right-8 top-[23px] hidden h-[2px] w-[calc(100%-4rem)] overflow-visible lg:block"
            viewBox="0 0 1000 2"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="1"
              x2="1000"
              y2="1"
              stroke="rgba(98, 230, 174, 0.55)"
              strokeWidth="2"
              className="hp-orbit-dash"
            />
          </svg>

          <ol className="relative grid gap-8 lg:grid-cols-5 lg:gap-6">
            {WORKFLOW_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li key={step.number} className="relative flex gap-4 lg:block lg:space-y-4">
                  <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#62E6AE]/50 bg-[#050B09] text-[#62E6AE] shadow-[0_0_20px_rgba(98,230,174,0.14)] lg:h-12 lg:w-12">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <div className="space-y-1.5 pt-0.5 lg:pt-0">
                    <span className="block text-xs font-semibold tracking-wider text-[#62E6AE]">
                      Step {step.number}
                    </span>
                    <h3 className="text-base font-semibold text-[#F4F5F2]">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-[#A5B0AA]">{step.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
