import { Check } from "lucide-react";

const USE_CASES = [
  "Start when you have no project idea.",
  "Evaluate an idea you already have.",
  "Understand the technologies needed to build it.",
  "Identify missing skills in your team.",
  "Find teammates with complementary skills.",
  "Discover APIs, datasets and developer tools.",
  "Learn from previous hackathon-winning projects.",
  "Organize tasks and prepare project submissions.",
] as const;

export function UseCasesSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)] rounded-2xl border border-[#9BEBC7]/15 bg-[#0B1511]/85 p-6 sm:p-10">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            Practical Use Cases
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            What Can You Actually Do With HackPrep?
          </h2>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((useCase) => (
            <li
              key={useCase}
              className="flex items-start gap-3 rounded-xl border border-[#9BEBC7]/12 bg-[#101B16]/85 p-4 text-sm leading-relaxed text-[#F4F5F2]"
            >
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#62E6AE]/15 text-[#62E6AE]">
                <Check className="h-3.5 w-3.5" />
              </span>
              <span>{useCase}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
