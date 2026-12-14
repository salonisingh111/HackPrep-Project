"use client";

export function ValidatorWaveBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <svg
        className="hp-wave-slow absolute -left-[10%] top-[8vh] h-[44vh] w-[200%]"
        viewBox="0 0 2880 320"
        preserveAspectRatio="none"
      >
        <path
          d="M0,170 C360,70 360,70 720,170 C1080,270 1080,270 1440,170 C1800,70 1800,70 2160,170 C2520,270 2520,270 2880,170"
          fill="none"
          stroke="var(--accent-secondary)"
          strokeOpacity="0.22"
          strokeWidth="1.25"
        />
        <path
          d="M0,225 C360,135 360,135 720,225 C1080,315 1080,315 1440,225 C1800,135 1800,135 2160,225 C2520,315 2520,315 2880,225"
          fill="none"
          stroke="var(--accent-secondary)"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      </svg>

      <svg
        className="hp-wave-slow absolute -left-[10%] top-[52vh] h-[40vh] w-[200%]"
        style={{ animationDelay: "-14s" }}
        viewBox="0 0 2880 320"
        preserveAspectRatio="none"
      >
        <path
          d="M0,150 C360,240 360,240 720,150 C1080,60 1080,60 1440,150 C1800,240 1800,240 2160,150 C2520,60 2520,60 2880,150"
          fill="none"
          stroke="var(--accent-secondary)"
          strokeOpacity="0.18"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
}
