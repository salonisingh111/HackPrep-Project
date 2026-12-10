"use client";

export function DiscoveryPageBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-75"
    >
      <svg
        className="hp-wave-slow absolute -left-[10%] top-[6vh] h-[44vh] w-[200%]"
        viewBox="0 0 2880 320"
        preserveAspectRatio="none"
      >
        <path
          d="M0,170 C360,70 360,70 720,170 C1080,270 1080,270 1440,170 C1800,70 1800,70 2160,170 C2520,270 2520,270 2880,170"
          fill="none"
          stroke="var(--wave-stroke-hero-soft)"
          strokeWidth="1.2"
        />
        <path
          d="M0,220 C360,130 360,130 720,220 C1080,310 1080,310 1440,220 C1800,130 1800,130 2160,220 C2520,310 2520,310 2880,220"
          fill="none"
          stroke="var(--wave-stroke-mid-2)"
          strokeWidth="0.95"
        />
      </svg>

      <svg
        className="hp-wave-medium absolute -left-[10%] top-[48vh] h-[42vh] w-[200%]"
        viewBox="0 0 2880 320"
        preserveAspectRatio="none"
      >
        <path
          d="M0,150 C360,240 360,240 720,150 C1080,60 1080,60 1440,150 C1800,240 1800,240 2160,150 C2520,60 2520,60 2880,150"
          fill="none"
          stroke="var(--wave-stroke-mid-1)"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
}
