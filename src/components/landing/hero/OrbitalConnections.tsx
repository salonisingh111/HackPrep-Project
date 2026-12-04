export function OrbitalConnections() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
      {/* Soft radial green ambient glow behind the central HackPrep panel */}
      <div className="absolute left-1/2 top-1/2 h-[320px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#62E6AE]/12 blur-3xl" />

      {/* Circular luminous pedestal ring beneath central panel */}
      <div className="absolute left-1/2 top-[67%] h-24 w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-[#62E6AE]/30 bg-[radial-gradient(ellipse_at_center,rgba(98,230,174,0.22)_0%,rgba(16,27,22,0.5)_55%,transparent_78%)] shadow-[0_0_48px_rgba(98,230,174,0.18)]" />
      <div className="absolute left-1/2 top-[69%] h-14 w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-[#9BEBC7]/25" />

      {/* Curved SVG orbital paths & animated light nodes */}
      <svg
        className="h-full w-full overflow-visible"
        viewBox="0 0 640 520"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="hpOrbitMint" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#62E6AE" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#62E6AE" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#9BEBC7" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Outer elliptical orbital ring */}
        <ellipse
          cx="320"
          cy="255"
          rx="255"
          ry="152"
          stroke="url(#hpOrbitMint)"
          strokeWidth="1"
          transform="rotate(-8 320 255)"
        />
        <ellipse
          cx="320"
          cy="255"
          rx="255"
          ry="152"
          stroke="rgba(98, 230, 174, 0.38)"
          strokeWidth="1.2"
          className="hp-orbit-dash"
          transform="rotate(-8 320 255)"
        />

        {/* Curved connector paths from floating modules toward central platform */}
        <path
          d="M150 96 Q245 145 290 215"
          stroke="rgba(98, 230, 174, 0.32)"
          strokeWidth="1.2"
        />
        <path
          d="M490 104 Q405 155 360 215"
          stroke="rgba(98, 230, 174, 0.32)"
          strokeWidth="1.2"
        />
        <path
          d="M122 252 Q195 258 248 258"
          stroke="rgba(155, 235, 199, 0.28)"
          strokeWidth="1.1"
        />
        <path
          d="M520 260 Q445 262 394 262"
          stroke="rgba(155, 235, 199, 0.28)"
          strokeWidth="1.1"
        />

        {/* Glowing orbital nodes */}
        <circle cx="298" cy="126" r="4.5" fill="#62E6AE" className="hp-orbit-pulse" />
        <circle cx="152" cy="196" r="3" fill="#9BEBC7" className="hp-orbit-pulse" />
        <circle cx="484" cy="186" r="3.2" fill="#62E6AE" className="hp-orbit-pulse" />
        <circle cx="534" cy="316" r="2.8" fill="#9BEBC7" className="hp-orbit-pulse" />
        <circle cx="118" cy="340" r="2.6" fill="#62E6AE" className="hp-orbit-pulse" />
      </svg>
    </div>
  );
}
