"use client";

import * as React from "react";

/**
 * Low-opacity drifting wave lines behind Technical Blueprint pages.
 * Pauses animation automatically when the browser tab is hidden.
 */
export function BlueprintWaveBackdrop() {
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    const onVisibility = () => setIsPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.15]"
    >
      <svg
        viewBox="0 0 1440 420"
        fill="none"
        className="h-full w-[200%] text-accent-primary"
        style={{
          animation: "wave-drift-slow 45s linear infinite",
          animationPlayState: isPaused ? "paused" : "running",
        }}
        preserveAspectRatio="none"
      >
        <path
          d="M0 120 C 240 40, 480 200, 720 120 C 960 40, 1200 200, 1440 120 L 1440 120"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M0 220 C 280 140, 520 300, 720 220 C 920 140, 1180 300, 1440 220"
          stroke="currentColor"
          strokeWidth="1.1"
          opacity="0.7"
        />
        <path
          d="M0 320 C 300 250, 540 380, 720 320 C 900 260, 1140 380, 1440 320"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0.5"
        />
      </svg>
    </div>
  );
}
