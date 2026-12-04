import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-[#9BEBC7]/20 bg-[#101B16]/90 p-8 sm:p-12 lg:flex-row lg:items-center backdrop-blur-md">
          <div className="max-w-xl space-y-3">
            <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
              Have an Idea? Let&apos;s Turn It Into a Project.
            </h2>
            <p className="text-base text-[#A5B0AA]">
              Start organizing your next hackathon journey with HackPrep.
            </p>
          </div>

          <Button asChild size="lg">
            <Link href="/signup">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
