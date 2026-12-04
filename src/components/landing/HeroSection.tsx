import { HeroContent } from "./hero/HeroContent";
import { PlatformVisualization } from "./hero/PlatformVisualization";

export function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden py-12 lg:py-20">
      <div className="mx-auto grid w-[min(92vw,1340px)] items-center gap-12 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10">
        <div>
          <HeroContent />
        </div>

        <div>
          <PlatformVisualization />
        </div>
      </div>
    </section>
  );
}
