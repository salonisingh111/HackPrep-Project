import { HeroAuthCard } from "./hero/HeroAuthCard";
import { HeroContent } from "./hero/HeroContent";
import { HeroFeatureStrip } from "./hero/HeroFeatureStrip";

interface HeroSectionProps {
  initialUserEmail?: string | null;
}

export function HeroSection({ initialUserEmail = null }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex flex-col justify-between overflow-hidden pb-6 pt-6 lg:min-h-screen lg:pb-6 lg:pt-8"
    >
      <div className="mx-auto my-auto grid w-[min(92vw,1340px)] items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
        <div>
          <HeroContent />
        </div>

        <div>
          <HeroAuthCard initialUserEmail={initialUserEmail} />
        </div>
      </div>

      <HeroFeatureStrip />
    </section>
  );
}
