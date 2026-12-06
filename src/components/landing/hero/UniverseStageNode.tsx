import { cn } from "@/lib/utils";
import type { JourneyStage } from "./journey-data";

interface UniverseStageNodeProps {
  stage: JourneyStage;
  isActive: boolean;
  onSelect: (id: JourneyStage["id"]) => void;
  className?: string;
}

export function UniverseStageNode({
  stage,
  isActive,
  onSelect,
  className,
}: UniverseStageNodeProps) {
  const Icon = stage.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(stage.id)}
      onMouseEnter={() => onSelect(stage.id)}
      onFocus={() => onSelect(stage.id)}
      aria-pressed={isActive}
      className={cn(
        "group flex min-h-[52px] items-center gap-2.5 rounded-full border px-3.5 py-2 text-left backdrop-blur-md transition-all duration-150",
        isActive
          ? "border-[#62E6AE]/80 bg-[#101B16]/95 shadow-[0_0_24px_rgba(98,230,174,0.2)]"
          : "border-[#9BEBC7]/20 bg-[#050B09]/85 hover:border-[#62E6AE]/50 hover:bg-[#0B1511]/95",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-150",
          isActive
            ? "border-[#62E6AE]/70 bg-[#62E6AE]/18 text-[#62E6AE]"
            : "border-[#9BEBC7]/20 bg-[#101B16] text-[#9BEBC7] group-hover:border-[#62E6AE]/50 group-hover:text-[#62E6AE]"
        )}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>

      <span className="min-w-0">
        <span className="block whitespace-nowrap text-[11px] font-bold tracking-wider text-[#F4F5F2]">
          {stage.step} — {stage.title}
        </span>
        <span className="block truncate text-[11px] text-[#A5B0AA] group-hover:text-[#9BEBC7]">
          {stage.contextTag}
        </span>
      </span>
    </button>
  );
}
