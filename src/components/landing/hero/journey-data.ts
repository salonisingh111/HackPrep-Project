import {
  BookOpen,
  Compass,
  FolderKanban,
  Lightbulb,
  Users,
  type LucideIcon,
} from "lucide-react";

export type JourneyStageId = "idea" | "planning" | "team" | "resources" | "development";

export interface JourneyStage {
  id: JourneyStageId;
  step: string;
  title: string;
  contextTag: string;
  description: string;
  moduleName: string;
  moduleHref: string;
  icon: LucideIcon;
  positionClass: string;
  svgX: number;
  svgY: number;
  curvePath: string;
}

export const UNIVERSE_CENTER = { x: 320, y: 224 } as const;

export const JOURNEY_STAGES: readonly JourneyStage[] = [
  {
    id: "idea",
    step: "01",
    title: "IDEA",
    contextTag: "Concept Discovery",
    description:
      "Generate practical hackathon ideas or evaluate your existing problem statement against time and team constraints.",
    moduleName: "Project Builder",
    moduleHref: "/project-builder",
    icon: Lightbulb,
    positionClass: "left-[22.8%] top-[15.3%]",
    svgX: 146,
    svgY: 72,
    curvePath: "M320 224 Q226 168 146 72",
  },
  {
    id: "planning",
    step: "02",
    title: "PLANNING",
    contextTag: "Technical Blueprint",
    description:
      "Turn selected concepts into a clear system architecture, realistic MVP scope, and skill gap assessment.",
    moduleName: "Project Builder",
    moduleHref: "/project-builder",
    icon: Compass,
    positionClass: "left-[77.2%] top-[15.3%]",
    svgX: 494,
    svgY: 72,
    curvePath: "M320 224 Q414 168 494 72",
  },
  {
    id: "team",
    step: "03",
    title: "TEAM",
    contextTag: "Skill Alignment",
    description:
      "Find teammates with complementary engineering and design strengths to cover every project role.",
    moduleName: "Team Hub",
    moduleHref: "/team-hub",
    icon: Users,
    positionClass: "left-[81.6%] top-[60.9%]",
    svgX: 522,
    svgY: 286,
    curvePath: "M320 224 Q428 232 522 286",
  },
  {
    id: "resources",
    step: "04",
    title: "RESOURCES",
    contextTag: "Tools & Archive",
    description:
      "Explore curated APIs, datasets, frameworks, and verified winning projects from past hackathons.",
    moduleName: "Resource Hub",
    moduleHref: "/resource-hub",
    icon: BookOpen,
    positionClass: "left-[50%] top-[88.1%]",
    svgX: 320,
    svgY: 414,
    curvePath: "M320 224 Q336 322 320 414",
  },
  {
    id: "development",
    step: "05",
    title: "DEVELOPMENT",
    contextTag: "Build & Submit",
    description:
      "Coordinate sprint tasks, track project milestones, organize documentation, and finalize submissions.",
    moduleName: "Project Workspace",
    moduleHref: "/project-workspace",
    icon: FolderKanban,
    positionClass: "left-[18.4%] top-[60.9%]",
    svgX: 118,
    svgY: 286,
    curvePath: "M320 224 Q212 232 118 286",
  },
];
