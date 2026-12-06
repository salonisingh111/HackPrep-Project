import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";

export function HeroContent() {
  return (
    <div className="space-y-5">
      <div className="space-y-4">
        <BrandLogo />
        <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#9BEBC7]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#62E6AE]" aria-hidden="true" />
          HACKATHON PREPARATION PLATFORM
        </p>
      </div>

      <h1
        id="hero-heading"
        className="text-4xl font-bold tracking-[-0.03em] text-[#F4F5F2] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.06]"
      >
        <span className="block">From Your</span>
        <span className="block bg-gradient-to-r from-[#F4F5F2] via-[#9BEBC7] to-[#62E6AE] bg-clip-text text-transparent">
          First Idea
        </span>
        <span className="block">to a Hackathon-Ready</span>
        <span className="relative inline-block text-[#62E6AE]">
          Project.
          <span
            aria-hidden="true"
            className="hp-accent-sweep absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#62E6AE] via-[#9BEBC7] to-transparent"
          />
        </span>
      </h1>

      <p className="max-w-lg text-base leading-relaxed text-[#A5B0AA] sm:text-lg">
        Turn your ideas into real projects. Plan smarter, find the right teammates, explore
        developer resources and manage your entire hackathon journey with HackPrep.
      </p>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Button
          asChild
          size="lg"
          className="rounded-full px-7 shadow-[0_0_28px_rgba(98,230,174,0.22)] transition-all duration-150 hover:shadow-[0_0_36px_rgba(98,230,174,0.34)]"
        >
          <Link href="#hero-login">
            Get Started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>

        <Button
          asChild
          variant="secondary"
          size="lg"
          className="rounded-full border-[#9BEBC7]/25 bg-[#0B1511]/70 px-6 hover:border-[#62E6AE]/50 hover:bg-[#101B16]"
        >
          <Link href="#how-hackprep-works">
            <PlayCircle className="h-4 w-4 text-[#9BEBC7]" aria-hidden="true" />
            Explore How It Works
          </Link>
        </Button>
      </div>
    </div>
  );
}
