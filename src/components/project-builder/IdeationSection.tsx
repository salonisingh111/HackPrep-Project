import Link from "next/link";
import { ArrowRight, Lightbulb, ScanSearch } from "lucide-react";

export function IdeationSection() {
  return (
    <section aria-labelledby="ideation-heading" className="space-y-5">
      <div className="space-y-1">
        <h2 id="ideation-heading" className="text-xl font-semibold text-[#F4F5F2] sm:text-2xl">
          What would you like to work on?
        </h2>
        <p className="text-sm text-[#A5B0AA]">
          Start with a new project idea or improve an idea you already have.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Card 01: AI Idea Generator */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/86 p-6 backdrop-blur-md transition-colors duration-150 hover:border-[#62E6AE]/45">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#62E6AE]">
                <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Explore Possibilities</span>
              </div>
              <span className="text-xs font-medium text-[#A5B0AA]">01</span>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#F4F5F2]">
              AI Idea Generator
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">
              Discover project ideas tailored to your interests, skills and hackathon goals.
            </p>
          </div>

          <div className="mt-7 flex flex-col items-start gap-4 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-medium text-[#9BEBC7]">
              Interests / Skills / Goals
            </span>
            <Link
              href="/project-builder/idea-generator"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#62E6AE] px-4 py-2 text-sm font-semibold text-[#050B09] transition-colors duration-150 hover:bg-[#9BEBC7]"
            >
              Generate ideas
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Card 02: Idea Analyzer */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/86 p-6 backdrop-blur-md transition-colors duration-150 hover:border-[#62E6AE]/45">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9BEBC7]">
                <ScanSearch className="h-4 w-4 shrink-0 text-[#62E6AE]" aria-hidden="true" />
                <span>Build on Your Idea</span>
              </div>
              <span className="text-xs font-medium text-[#A5B0AA]">02</span>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#F4F5F2]">
              Idea Analyzer
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">
              Review your idea, understand its strengths and find opportunities to improve it.
            </p>
          </div>

          <div className="mt-7 flex flex-col items-start gap-4 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-medium text-[#9BEBC7]">
              Strengths / Gaps / Opportunities
            </span>
            <Link
              href="/project-builder/idea-analyzer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#62E6AE]/35 bg-[#0B1511]/90 px-4 py-2 text-sm font-semibold text-[#62E6AE] transition-colors duration-150 hover:border-[#62E6AE] hover:bg-[#14221C]"
            >
              Analyze idea
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
