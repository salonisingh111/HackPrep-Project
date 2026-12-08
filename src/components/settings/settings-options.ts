import type { NotificationSettings, PrivacySettings } from "@/lib/settings/types";

export const NOTIFICATION_GROUPS: readonly {
  heading: string;
  items: readonly { key: keyof NotificationSettings; label: string; description: string }[];
}[] = [
  {
    heading: "Team Notifications",
    items: [
      { key: "teamInvites", label: "Team invitations", description: "Alerts when someone invites you to join a team." },
      { key: "teamJoinRequests", label: "Join request updates", description: "Notifications when team join requests are accepted or declined." },
      { key: "teamNewMembers", label: "New team members", description: "Updates when a new builder joins one of your teams." },
      { key: "teamUpdates", label: "Team-related updates", description: "Role changes and team coordination announcements." },
    ],
  },
  {
    heading: "Project Notifications",
    items: [
      { key: "projectTaskAssigned", label: "New task assignments", description: "Alerts when tasks are assigned to you in a workspace." },
      { key: "projectTaskDeadlines", label: "Task deadline reminders", description: "Reminders for upcoming or overdue workspace tasks." },
      { key: "projectUpdates", label: "Project updates", description: "Lifecycle status changes across active projects." },
      { key: "projectMilestones", label: "Milestone updates", description: "Alerts when project milestones approach target dates." },
    ],
  },
  {
    heading: "Hackathon Notifications",
    items: [
      { key: "hackathonPrep", label: "Preparation reminders", description: "Nudges tied to your saved hackathon preparation stages." },
      { key: "hackathonDeadlines", label: "Important upcoming deadlines", description: "High-priority alerts 48 hours before key event dates." },
      { key: "hackathonSubmissions", label: "Submission reminders", description: "Final checklist reminders ahead of hackathon submission." },
    ],
  },
];

export const PRIVACY_FIELD_TOGGLES: readonly {
  key: Exclude<keyof PrivacySettings, "isPublic">;
  id: string;
  label: string;
  description: string;
}[] = [
  {
    key: "allowDiscovery",
    id: "priv-discovery",
    label: "Allow other users to discover my profile",
    description: "Controls indexing inside Team Hub teammate search and Supabase public discovery policies.",
  },
  {
    key: "showSkills",
    id: "priv-skills",
    label: "Show technical skills",
    description: "Include languages, frameworks, and tools in public teammate discovery results.",
  },
  {
    key: "showAchievements",
    id: "priv-ach",
    label: "Show hackathon achievements",
    description: "Display verified hackathon placements and awards on public discovery cards.",
  },
  {
    key: "showCollaborationAvailability",
    id: "priv-collab",
    label: "Show collaboration availability",
    description: "Let prospective teammates see whether you are open to joining teams and your schedule.",
  },
];
