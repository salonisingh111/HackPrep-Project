"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

const AUTH_WAVE_ROUTES = new Set(["/", "/login", "/signup", "/forgot-password", "/logout"]);

export function WaveBackground() {
  const pathname = usePathname();
  const waveScope = AUTH_WAVE_ROUTES.has(pathname) ? "auth" : "app";
  const heroLayerRef = React.useRef<HTMLDivElement | null>(null);
  const midLayerRef = React.useRef<HTMLDivElement | null>(null);
  const deepLayerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const layers: Array<{ el: HTMLDivElement | null; py: number; px: number }> = [
      { el: heroLayerRef.current, py: 0.08, px: -0.03 },
      { el: midLayerRef.current, py: -0.06, px: 0.035 },
      { el: deepLayerRef.current, py: 0.05, px: -0.02 },
    ];

    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;
    let rafId: number | null = null;

    const applyOffsets = () => {
      const mobileFactor = window.innerWidth <= 768 ? 0.45 : 1;
      layers.forEach(({ el, py, px }) => {
        if (!el) return;
        const offsetY = Math.round(currentScroll * py * mobileFactor * 100) / 100;
        const offsetX = Math.round(currentScroll * px * mobileFactor * 100) / 100;
        el.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
      });
    };

    const tick = () => {
      const delta = targetScroll - currentScroll;
      if (Math.abs(delta) < 0.25) {
        currentScroll = targetScroll;
        applyOffsets();
        rafId = null;
        return;
      }
      currentScroll += delta * 0.12;
      applyOffsets();
      rafId = window.requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      if (motionQuery.matches) return;
      targetScroll = window.scrollY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applyOffsets();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", applyOffsets, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", applyOffsets);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-wave-scope={waveScope}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-bg-main"
      style={{ opacity: "var(--wave-opacity)" }}
    >
      {/* Multi-zone emerald radial ambiance */}
      <div className="hp-wave-layer hp-ambient-shift absolute -inset-[4%] bg-[radial-gradient(ellipse_78%_55%_at_72%_18%,var(--accent-soft),transparent_65%),radial-gradient(ellipse_62%_48%_at_20%_46%,var(--accent-soft),transparent_65%)]" />

      {/* Low-contrast geometric depth lines */}
      <div
        className="hp-wave-layer absolute inset-0 opacity-[0.42]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--wave-grid-h) 1px, transparent 1px), linear-gradient(to bottom, var(--wave-grid-v) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
        }}
      />

      {/* Layer 1: Upper flowing ribbon + glowing strokes + particles */}
      <div
        ref={heroLayerRef}
        className="hp-wave-layer absolute -left-[12%] top-[-4vh] z-[1] h-[76vh] min-h-[520px] w-[124%] will-change-transform"
      >
        <svg
          className="hp-wave-slow h-full w-[200%] overflow-visible"
          viewBox="0 0 2880 520"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="hpWaveStrokeMint" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--wave-grad-edge)" />
              <stop offset="35%" stopColor="var(--wave-grad-mid)" />
              <stop offset="70%" stopColor="var(--wave-grad-highlight)" />
              <stop offset="100%" stopColor="var(--wave-grad-edge)" />
            </linearGradient>
            <linearGradient id="hpWaveRibbonHero" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--wave-ribbon-start)" />
              <stop offset="100%" stopColor="var(--wave-ribbon-end)" />
            </linearGradient>
          </defs>
          <path
            d="M0,290 C360,110 360,110 720,270 C1080,430 1080,430 1440,290 C1800,110 1800,110 2160,270 C2520,430 2520,430 2880,290 L2880,520 L0,520 Z"
            fill="url(#hpWaveRibbonHero)"
          />
          <path
            className="hp-wave-glow"
            d="M0,290 C360,110 360,110 720,270 C1080,430 1080,430 1440,290 C1800,110 1800,110 2160,270 C2520,430 2520,430 2880,290"
            fill="none"
            stroke="url(#hpWaveStrokeMint)"
            strokeWidth="1.6"
          />
          <path
            className="hp-wave-soft"
            d="M0,210 C360,360 360,360 720,210 C1080,60 1080,60 1440,210 C1800,360 1800,360 2160,210 C2520,60 2520,60 2880,210"
            fill="none"
            stroke="var(--wave-stroke-hero-soft)"
            strokeWidth="1.1"
          />
          <circle className="hp-wave-particle" cx="390" cy="182" r="2.6" fill="#62E6AE" />
          <circle
            className="hp-wave-particle hp-wave-particle-delay-1"
            cx="980"
            cy="368"
            r="2.2"
            fill="#9BEBC7"
          />
          <circle
            className="hp-wave-particle hp-wave-particle-delay-2"
            cx="1830"
            cy="182"
            r="2.6"
            fill="#9BEBC7"
          />
          <circle className="hp-wave-particle" cx="2420" cy="368" r="2.2" fill="#62E6AE" />
        </svg>
      </div>

      {/* Layer 2: Mid-page opposing wave */}
      <div
        ref={midLayerRef}
        className="hp-wave-layer absolute -left-[12%] top-[30vh] z-[2] h-[70vh] min-h-[480px] w-[124%] will-change-transform"
      >
        <svg
          className="hp-wave-medium h-full w-[200%] overflow-visible"
          viewBox="0 0 2880 480"
          preserveAspectRatio="none"
        >
          <path
            className="hp-wave-glow"
            d="M0,240 C360,90 360,90 720,240 C1080,390 1080,390 1440,240 C1800,90 1800,90 2160,240 C2520,390 2520,390 2880,240"
            fill="none"
            stroke="var(--wave-stroke-mid-1)"
            strokeWidth="1.3"
          />
          <path
            d="M0,310 C360,180 360,180 720,310 C1080,440 1080,440 1440,310 C1800,180 1800,180 2160,310 C2520,440 2520,440 2880,310"
            fill="none"
            stroke="var(--wave-stroke-mid-2)"
            strokeWidth="1"
          />
          <circle
            className="hp-wave-particle hp-wave-particle-delay-1"
            cx="540"
            cy="175"
            r="2"
            fill="#9BEBC7"
          />
          <circle
            className="hp-wave-particle hp-wave-particle-delay-2"
            cx="1210"
            cy="348"
            r="2.4"
            fill="#62E6AE"
          />
          <circle className="hp-wave-particle" cx="1980" cy="175" r="2" fill="#9BEBC7" />
          <circle className="hp-wave-particle" cx="2650" cy="348" r="2.4" fill="#62E6AE" />
        </svg>
      </div>

      {/* Layer 3: Lower deep wave */}
      <div
        ref={deepLayerRef}
        className="hp-wave-layer absolute -left-[12%] top-[56vh] z-[3] h-[68vh] min-h-[460px] w-[124%] will-change-transform"
      >
        <svg
          className="hp-wave-fast h-full w-[200%] overflow-visible"
          viewBox="0 0 2880 460"
          preserveAspectRatio="none"
        >
          <path
            className="hp-wave-soft"
            d="M0,220 C360,340 360,340 720,220 C1080,100 1080,100 1440,220 C1800,340 1800,340 2160,220 C2520,100 2520,100 2880,220"
            fill="none"
            stroke="var(--wave-stroke-deep-1)"
            strokeWidth="1.2"
          />
          <path
            d="M0,275 C360,145 360,145 720,275 C1080,405 1080,405 1440,275 C1800,145 1800,145 2160,275 C2520,405 2520,405 2880,275"
            fill="none"
            stroke="var(--wave-stroke-deep-2)"
            strokeWidth="0.95"
          />
          <circle
            className="hp-wave-particle hp-wave-particle-delay-2"
            cx="720"
            cy="220"
            r="2.2"
            fill="#9BEBC7"
          />
          <circle className="hp-wave-particle" cx="2160" cy="220" r="2.2" fill="#62E6AE" />
        </svg>
      </div>

      {/* Atmospheric vignette */}
      <div className="absolute inset-0 z-[4] bg-[radial-gradient(circle_at_50%_40%,transparent_40%,var(--background)_100%)]" />
    </div>
  );
}
