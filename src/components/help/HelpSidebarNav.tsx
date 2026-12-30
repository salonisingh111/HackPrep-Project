"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import type { HelpCategoryGroup, HelpCategoryId } from "@/lib/help/types";
import { cn } from "@/lib/utils";

interface HelpSidebarNavProps {
  categories: HelpCategoryGroup[];
  activeArticleId: string;
  onSelectArticle: (id: string) => void;
}

export function HelpSidebarNav({
  categories,
  activeArticleId,
  onSelectArticle,
}: HelpSidebarNavProps) {
  const activeCatId =
    categories.find((c) => c.articles.some((a) => a.id === activeArticleId))?.id ??
    "getting-started";

  const [openCats, setOpenCats] = React.useState<Record<string, boolean>>(() => ({
    [activeCatId]: true,
    "project-builder": true,
    "project-workspace": true,
  }));

  React.useEffect(() => {
    setOpenCats((prev) => (prev[activeCatId] ? prev : { ...prev, [activeCatId]: true }));
  }, [activeCatId]);

  const toggleCat = (id: HelpCategoryId) => {
    setOpenCats((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <nav aria-label="Help Center topics" className="space-y-1.5 rounded-2xl border border-border-main bg-bg-card p-3 shadow-[var(--shadow-card)] lg:sticky lg:top-20">
      {categories.map((cat) => {
        const isSingle = cat.articles.length === 1;
        const isOpen = Boolean(openCats[cat.id]);

        if (isSingle) {
          const article = cat.articles[0];
          const isSelected = article.id === activeArticleId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectArticle(article.id)}
              aria-current={isSelected ? "page" : undefined}
              className={cn(
                "flex min-h-[42px] w-full items-center rounded-xl px-3 text-left text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSelected ? "bg-accent-primary text-accent-primary-fg" : "text-text-main hover:bg-bg-secondary"
              )}
            >
              {cat.label}
            </button>
          );
        }

        return (
          <div key={cat.id} className="space-y-1">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggleCat(cat.id)}
              className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-xs font-bold text-text-main transition-colors hover:bg-bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <span>{cat.label}</span>
              <ChevronDown className={cn("h-3.5 w-3.5 text-text-muted transition-transform duration-150", isOpen && "rotate-180")} aria-hidden="true" />
            </button>
            {isOpen && (
              <ul className="ml-2 space-y-0.5 border-l border-border-main pl-2.5">
                {cat.articles.map((art) => {
                  const isSelected = art.id === activeArticleId;
                  return (
                    <li key={art.id}>
                      <button
                        type="button"
                        onClick={() => onSelectArticle(art.id)}
                        aria-current={isSelected ? "page" : undefined}
                        className={cn(
                          "flex min-h-[38px] w-full items-center rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                          isSelected
                            ? "bg-accent-soft font-semibold text-accent-primary"
                            : "text-text-secondary hover:bg-bg-secondary hover:text-text-main"
                        )}
                      >
                        {art.title}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
