"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Search, X } from "lucide-react";
import { ALL_HELP_ARTICLES, findHelpArticle, HELP_CATEGORIES, searchHelpArticles } from "@/lib/help/catalog";
import { Input } from "@/components/ui/input";
import { HelpArticleView } from "./HelpArticleView";
import { HelpSidebarNav } from "./HelpSidebarNav";

export function HelpCenterClient({ initialArticleId }: { initialArticleId?: string }) {
  const router = useRouter();
  const [activeId, setActiveId] = React.useState(() => findHelpArticle(initialArticleId).id);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (initialArticleId) setActiveId(findHelpArticle(initialArticleId).id);
  }, [initialArticleId]);

  const activeArticle = findHelpArticle(activeId);
  const categoryLabel =
    HELP_CATEGORIES.find((c) => c.id === activeArticle.categoryId)?.label ?? "Help Guide";
  const searchResults = React.useMemo(() => searchHelpArticles(query), [query]);
  const isSearching = query.trim().length > 0;

  const selectArticle = (id: string) => {
    setActiveId(id);
    setQuery("");
    router.replace(`/help?article=${encodeURIComponent(id)}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 pb-12">
      <header className="hp-fade-up flex flex-col justify-between gap-4 border-b border-border-main pb-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">
            HackPrep <span className="hp-gradient-text">Help Center</span>
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Step-by-step documentation for every HackPrep module, workflow, and troubleshooting topic.
          </p>
        </div>

        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search Help Center articles"
            placeholder="Search modules, actions, or issues..."
            className="pl-9 pr-9"
          />
          {isSearching && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-text-muted hover:text-text-main"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {isSearching ? (
        <section className="space-y-3">
          <p className="text-xs font-semibold text-text-secondary">
            {searchResults.length} matching {searchResults.length === 1 ? "guide" : "guides"} for &ldquo;{query}&rdquo;
          </p>
          {searchResults.length === 0 ? (
            <div className="rounded-2xl border border-border-main bg-bg-card p-8 text-center text-xs text-text-secondary">
              No guides matched your search. Try searching a module name like &ldquo;blueprint&rdquo;, &ldquo;team&rdquo;, &ldquo;validator&rdquo;, or &ldquo;login&rdquo;.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => selectArticle(res.id)}
                  className="hp-card-interactive flex flex-col justify-between gap-2 rounded-2xl border border-border-main bg-bg-card p-5 text-left shadow-[var(--shadow-card)]"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-accent-primary">
                      <BookOpen className="h-3 w-3" aria-hidden="true" /> {res.categoryId.replace("-", " ")}
                    </span>
                    <h2 className="text-sm font-bold text-text-main">{res.title}</h2>
                    <p className="line-clamp-2 text-xs text-text-secondary">{res.purpose}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="lg:hidden">
            <label htmlFor="help-mobile-topic" className="mb-1 block text-xs font-semibold text-text-main">Jump to guide</label>
            <select
              id="help-mobile-topic"
              value={activeArticle.id}
              onChange={(e) => selectArticle(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main"
            >
              {HELP_CATEGORIES.map((cat) => (
                <optgroup key={cat.id} label={cat.label}>
                  {cat.articles.map((a) => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
            <div className="hidden lg:block">
              <HelpSidebarNav categories={HELP_CATEGORIES} activeArticleId={activeArticle.id} onSelectArticle={selectArticle} />
            </div>
            <HelpArticleView
              article={activeArticle}
              categoryLabel={categoryLabel}
              allArticles={ALL_HELP_ARTICLES}
              onSelectArticle={selectArticle}
            />
          </div>
        </>
      )}
    </div>
  );
}
