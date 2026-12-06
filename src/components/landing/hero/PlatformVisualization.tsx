"use client";

import * as React from "react";
import { UniverseCoreNode } from "./UniverseCoreNode";
import { UniverseOrbitalSvg } from "./UniverseOrbitalSvg";
import { UniverseReadout } from "./UniverseReadout";
import { UniverseStageNode } from "./UniverseStageNode";
import { JOURNEY_STAGES, type JourneyStageId } from "./journey-data";

export function PlatformVisualization() {
  const [activeStageId, setActiveStageId] = React.useState<JourneyStageId>("idea");

  const activeStage =
    JOURNEY_STAGES.find((stage) => stage.id === activeStageId) ?? JOURNEY_STAGES[0];

  return (
    <div aria-label="The HackPrep Project Universe interactive visualization" className="relative">
      {/* Ambient radial lighting behind the orbital universe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#62E6AE]/10 blur-3xl"
      />

      {/* Desktop / Tablet Orbital Universe */}
      <div className="relative mx-auto hidden aspect-[640/470] w-full max-w-[560px] xl:max-w-[590px] md:block">
        <UniverseOrbitalSvg activeStageId={activeStageId} />

        <div className="absolute left-1/2 top-[47.7%] -translate-x-1/2 -translate-y-1/2">
          <UniverseCoreNode />
        </div>

        {JOURNEY_STAGES.map((stage) => (
          <UniverseStageNode
            key={stage.id}
            stage={stage}
            isActive={stage.id === activeStageId}
            onSelect={setActiveStageId}
            className={`absolute z-20 w-[168px] -translate-x-1/2 -translate-y-1/2 xl:w-[196px] ${stage.positionClass}`}
          />
        ))}
      </div>

      {/* Mobile Simplified Connected Orbital Stack */}
      <div className="flex flex-col items-center gap-6 py-2 md:hidden">
        <UniverseCoreNode />

        <div className="relative w-full space-y-2.5 pl-4 before:absolute before:bottom-4 before:left-1 before:top-4 before:w-px before:bg-gradient-to-b before:from-[#62E6AE]/60 before:via-[#9BEBC7]/30 before:to-transparent">
          {JOURNEY_STAGES.map((stage) => (
            <UniverseStageNode
              key={stage.id}
              stage={stage}
              isActive={stage.id === activeStageId}
              onSelect={setActiveStageId}
              className="w-full"
            />
          ))}
        </div>
      </div>

      <UniverseReadout activeStage={activeStage} />
    </div>
  );
}
