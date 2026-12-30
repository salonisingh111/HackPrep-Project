export type HelpCategoryId =
  | "getting-started"
  | "project-builder"
  | "team-hub"
  | "resource-hub"
  | "project-workspace"
  | "dashboard"
  | "account-settings"
  | "troubleshooting"
  | "contact-support";

export interface HelpArticle {
  id: string;
  categoryId: HelpCategoryId;
  title: string;
  purpose: string;
  whenToUse: string;
  beforeStarting: string[];
  steps: string[];
  expectedOutcome: string;
  relatedIds: string[];
  ctaHref?: string;
  ctaLabel?: string;
  availabilityNote?: string;
  keywords: string[];
}

export interface HelpCategoryGroup {
  id: HelpCategoryId;
  label: string;
  articles: HelpArticle[];
}
