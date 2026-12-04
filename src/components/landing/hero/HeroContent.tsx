import Link from "next/link";
import { ArrowRight, PlayCircle, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroFeatureHighlights } from "./HeroFeatureHighlights";

export function HeroContent() {
  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#9BEBC7]/20 bg-[#101B16]/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
        <Rocket className="h-3.5 w-3.5 text-[#62E6AE]" aria-hidden="true" />
        <span>Hackathon Preparation Platform</span>
      </div>

      <h1
        id="hero-heading"
        className="text-4xl font-bold tracking-tight text-[#F4F5F2] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]"
      >
        From Hackathon Idea
        <br />
        to{" "}
        <span className="relative inline-block text-[#62E6AE]">
          Project-Ready.
          <span
            aria-hidden="true"
            className="absolute -bottom-1 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#62E6AE] via-[#9BEBC7]/70 to-transparent"
          />
        </span>
      </h1>

      <p className="max-w-lg text-base leading-relaxed text-[#A5B0AA] sm:text-[1.0625rem]">
        Plan your ideas, find your teammates, explore resources and build your next hackathon
        project — all in one place.
      </p>

      <div className="flex flex-wrap items-center gap-3.5 pt-1">
        <Button asChild size="lg" className="rounded-full px-7">
          <Link href="/signup">
            Get Started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>

        <Button asChild variant="secondary" size="lg" className="rounded-full px-6">
          <Link href="#how-hackprep-works">
            <PlayCircle className="h-4 w-4 text-[#9BEBC7]" aria-hidden="true" />
            Explore How It Works
          </Link>
        </Button>
      </div>

      <HeroFeatureHighlights />
    </div>
  );
}
