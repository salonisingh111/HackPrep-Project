import {
  BookOpen,
  Compass,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Settings,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface AppNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const MAIN_NAV_ITEMS: readonly AppNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Project Builder", href: "/project-builder", icon: Compass },
  { label: "Team Hub", href: "/team-hub", icon: Users },
  { label: "Resource Hub", href: "/resource-hub", icon: BookOpen },
  { label: "Project Workspace", href: "/project-workspace", icon: FolderKanban },
];

export const ACCOUNT_NAV_ITEMS: readonly AppNavItem[] = [
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Help & Support", href: "/help", icon: HelpCircle },
  { label: "My Profile", href: "/profile", icon: User },
];
