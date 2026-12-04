import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  Lightbulb,
  Users,
} from "lucide-react";
import { CentralPlatformCard } from "./CentralPlatformCard";
import { ModuleFloatingCard } from "./ModuleFloatingCard";
import { OrbitalConnections } from "./OrbitalConnections";

const FLOATING_MODULES = [
  {
    title: "Project Builder",
    description: "Turn ideas into actionable plans.",
    href: "/project-builder",
    icon: Lightbulb,
    desktopPosition: "md:absolute md:left-4 md:top-3 md:z-20 md:w-[215px]",
  },
  {
    title: "Team Hub",
    description: "Find and build your team.",
    href: "/team-hub",
    icon: Users,
    desktopPosition: "md:absolute md:right-3 md:top-6 md:z-20 md:w-[205px]",
  },
  {
    title: "Resource Hub",
    description: "Explore tools and resources.",
    href: "/resource-hub",
    icon: BookOpen,
    desktopPosition: "md:absolute md:left-0 md:top-[196px] md:z-20 md:w-[205px]",
  },
  {
    title: "Project Workspace",
    description: "Manage tasks and track progress.",
    href: "/project-workspace",
    icon: ClipboardCheck,
    desktopPosition: "md:absolute md:right-0 md:top-[206px] md:z-20 md:w-[215px]",
  },
  {
    title: "Dashboard",
    description: "Your hackathon control center.",
    href: "/dashboard",
    icon: ChartNoAxesColumnIncreasing,
    desktopPosition:
      "md:absolute md:bottom-3 md:left-1/2 md:z-20 md:w-[235px] md:-translate-x-1/2",
  },
] as const;

export function PlatformVisualization() {
  return (
    <div
      aria-label="HackPrep connected platform and five module links"
      className="relative flex flex-col items-center gap-6 md:min-h-[480px] md:justify-center lg:min-h-[510px]"
    >
      <OrbitalConnections />

      <div className="relative z-10 w-full md:-mt-6">
        <CentralPlatformCard />
      </div>

      {/* Desktop/Tablet orbital floating placement; clean responsive grid on mobile */}
      <div className="relative z-20 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 md:contents">
        {FLOATING_MODULES.map((mod) => (
          <ModuleFloatingCard
            key={mod.href}
            title={mod.title}
            description={mod.description}
            href={mod.href}
            icon={mod.icon}
            className={mod.desktopPosition}
          />
        ))}
      </div>
    </div>
  );
}
