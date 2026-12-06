import { JOURNEY_STAGES, UNIVERSE_CENTER, type JourneyStageId } from "./journey-data";

interface UniverseOrbitalSvgProps {
  activeStageId: JourneyStageId;
}

const AMBIENT_PARTICLES = [
  { cx: 88, cy: 152, r: 1.8, delayClass: "" },
  { cx: 556, cy: 160, r: 1.6, delayClass: "hp-wave-particle-delay-1" },
  { cx: 196, cy: 368, r: 1.8, delayClass: "hp-wave-particle-delay-2" },
  { cx: 446, cy: 368, r: 1.6, delayClass: "" },
  { cx: 320, cy: 42, r: 2, delayClass: "hp-wave-particle-delay-1" },
] as const;

export function UniverseOrbitalSvg({ activeStageId }: UniverseOrbitalSvgProps) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      viewBox="0 0 640 470"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="hpUniverseGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#62E6AE" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#62E6AE" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#050B09" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={UNIVERSE_CENTER.x} cy={UNIVERSE_CENTER.y} r="196" fill="url(#hpUniverseGlow)" />

      {/* Outer concentric orbital rings */}
      <circle
        cx={UNIVERSE_CENTER.x}
        cy={UNIVERSE_CENTER.y}
        r="194"
        stroke="rgba(155, 235, 199, 0.14)"
        strokeWidth="1"
        strokeDasharray="3 8"
        className="hp-orbit-rotate-slow"
      />
      <ellipse
        cx={UNIVERSE_CENTER.x}
        cy={UNIVERSE_CENTER.y}
        rx="236"
        ry="140"
        stroke="rgba(98, 230, 174, 0.2)"
        strokeWidth="1"
        transform={`rotate(-14 ${UNIVERSE_CENTER.x} ${UNIVERSE_CENTER.y})`}
      />
      <circle
        cx={UNIVERSE_CENTER.x}
        cy={UNIVERSE_CENTER.y}
        r="122"
        stroke="rgba(98, 230, 174, 0.24)"
        strokeWidth="1"
        strokeDasharray="10 14"
        className="hp-orbit-rotate-reverse"
      />

      {/* Curved paths from central HACKPREP PROJECT node to all 5 stages */}
      {JOURNEY_STAGES.map((stage) => {
        const isActive = stage.id === activeStageId;
        return (
          <g key={stage.id}>
            <path
              d={stage.curvePath}
              stroke={isActive ? "rgba(98, 230, 174, 0.85)" : "rgba(155, 235, 199, 0.2)"}
              strokeWidth={isActive ? "1.8" : "1.1"}
              className={isActive ? "hp-orbit-dash transition-all duration-300" : "transition-all duration-300"}
            />
            <circle
              cx={stage.svgX}
              cy={stage.svgY}
              r={isActive ? "4.5" : "2.5"}
              fill={isActive ? "#62E6AE" : "#9BEBC7"}
              fillOpacity={isActive ? "0.95" : "0.45"}
            />
          </g>
        );
      })}

      {/* Subtle floating coordinate particles */}
      {AMBIENT_PARTICLES.map((particle, idx) => (
        <circle
          key={idx}
          cx={particle.cx}
          cy={particle.cy}
          r={particle.r}
          fill="#9BEBC7"
          className={`hp-wave-particle ${particle.delayClass}`}
        />
      ))}
    </svg>
  );
}
