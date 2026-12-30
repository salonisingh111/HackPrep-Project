import { PROJECT_BUILDER_ARTICLES } from "./articles-builder";
import { COLLAB_RESOURCE_ARTICLES } from "./articles-collab";
import { GETTING_STARTED_ARTICLES } from "./articles-getting-started";
import { TROUBLESHOOTING_ARTICLES } from "./articles-support";
import { WORKSPACE_ARTICLES } from "./articles-workspace";
import type { HelpArticle, HelpCategoryGroup } from "./types";

export const ALL_HELP_ARTICLES: HelpArticle[] = [
  ...GETTING_STARTED_ARTICLES,
  ...PROJECT_BUILDER_ARTICLES,
  ...COLLAB_RESOURCE_ARTICLES,
  ...WORKSPACE_ARTICLES,
  ...TROUBLESHOOTING_ARTICLES,
];

function byCategory(id: HelpArticle["categoryId"]): HelpArticle[] {
  return ALL_HELP_ARTICLES.filter((a) => a.categoryId === id);
}

export const HELP_CATEGORIES: HelpCategoryGroup[] = [
  { id: "getting-started", label: "Getting Started", articles: byCategory("getting-started") },
  { id: "project-builder", label: "Project Builder", articles: byCategory("project-builder") },
  { id: "team-hub", label: "Team Hub", articles: byCategory("team-hub") },
  { id: "resource-hub", label: "Resource Hub", articles: byCategory("resource-hub") },
  { id: "project-workspace", label: "Project Workspace", articles: byCategory("project-workspace") },
  { id: "dashboard", label: "Dashboard", articles: byCategory("dashboard") },
  { id: "account-settings", label: "Account & Settings", articles: byCategory("account-settings") },
  { id: "troubleshooting", label: "Troubleshooting", articles: byCategory("troubleshooting") },
  { id: "contact-support", label: "Contact Support", articles: byCategory("contact-support") },
];

export function findHelpArticle(id?: string | null): HelpArticle {
  const clean = (id ?? "").trim();
  return ALL_HELP_ARTICLES.find((a) => a.id === clean) ?? ALL_HELP_ARTICLES[0];
}

export function searchHelpArticles(query: string): HelpArticle[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_HELP_ARTICLES;
  const terms = q.split(/\s+/).filter(Boolean);
  return ALL_HELP_ARTICLES.filter((article) => {
    const haystack = [
      article.title,
      article.categoryId,
      article.purpose,
      article.whenToUse,
      ...article.steps,
      ...article.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}
