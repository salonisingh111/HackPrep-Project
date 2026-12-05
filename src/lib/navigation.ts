export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Project Builder", href: "/project-builder" },
  { label: "Team Hub", href: "/team-hub" },
  { label: "Resource Hub", href: "/resource-hub" },
  { label: "Project Workspace", href: "/project-workspace" },
  { label: "Dashboard", href: "/dashboard" },
];
