import {
  BookOpen,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Lightbulb,
  Layers,
  ScanSearch,
  Settings,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface AppNavSubItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface AppNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  subItems?: readonly AppNavSubItem[];
}

export const MAIN_NAV_ITEMS: readonly AppNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Project Builder",
    href: "/project-builder",
    icon: Compass,
    subItems: [
      { label: "Idea Discovery", href: "/project-builder/idea-generator", icon: Lightbulb },
      { label: "Project Validator", href: "/project-builder/validator", icon: ScanSearch },
      { label: "Technical Blueprint", href: "/project-builder/technical-blueprint", icon: Layers },
    ],
  },
  { label: "Project Workspace", href: "/project-workspace", icon: FolderKanban },
  { label: "Team Hub", href: "/team-hub", icon: Users },
  { label: "Resource Hub", href: "/resource-hub", icon: BookOpen },
];

export const ACCOUNT_NAV_ITEMS: readonly AppNavItem[] = [
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "My Profile", href: "/profile", icon: User },
];
