"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from "lucide-react";
import type { HelpArticle } from "@/lib/help/types";
import { Button } from "@/components/ui/button";

interface HelpArticleViewProps {
  article: HelpArticle;
  categoryLabel: string;
  allArticles: HelpArticle[];
  onSelectArticle: (id: string) => void;
}

export function HelpArticleView({
  article,
  categoryLabel,
  allArticles,
  onSelectArticle,
}: HelpArticleViewProps) {
  const idx = allArticles.findIndex((a) => a.id === article.id);
  const prevArticle = idx > 0 ? allArticles[idx - 1] : null;
  const nextArticle = idx >= 0 && idx < allArticles.length - 1 ? allArticles[idx + 1] : null;
  const relatedArticles = article.relatedIds
    .map((rid) => allArticles.find((a) => a.id === rid))
    .filter((a): a is HelpArticle => Boolean(a));

  return (
    <article className="hp-fade-up space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
      <header className="space-y-2 border-b border-border-main pb-5">
        <span className="inline-flex rounded-full border border-accent-primary/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
          {categoryLabel}
        </span>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-text-main sm:text-2xl">{article.title}</h2>
          {article.ctaHref && article.ctaLabel && (
            <Button asChild size="sm">
              <Link href={article.ctaHref}>
                {article.ctaLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
        <p className="text-sm leading-relaxed text-text-secondary">{article.purpose}</p>
      </header>

      {article.availabilityNote && (
        <div role="note" className="flex items-start gap-2.5 rounded-xl border border-border-main bg-[var(--cyan-surface)]/70 p-4 text-xs text-[var(--cyan-text)]">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{article.availabilityNote}</span>
        </div>
      )}

      {article.id === "getting-started" && (
        <div className="grid gap-2.5 rounded-xl border border-border-main bg-bg-secondary/70 p-4 sm:grid-cols-5">
          {["01 Builder", "02 Team Hub", "03 Resources", "04 Workspace", "05 Dashboard"].map((stepLabel) => (
            <div key={stepLabel} className="rounded-lg border border-border-main bg-bg-card px-3 py-2 text-center text-[11px] font-semibold text-text-main">
              {stepLabel}
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">When to use this</h3>
          <p className="text-xs leading-relaxed text-text-main">{article.whenToUse}</p>
        </section>
        <section className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">Before you start</h3>
          <ul className="space-y-1 text-xs text-text-main">
            {article.beforeStarting.map((req) => (
              <li key={req} className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-primary" aria-hidden="true" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="space-y-2.5">
        <h3 className="text-sm font-bold text-text-main">Step-by-step instructions</h3>
        <ol className="space-y-2">
          {article.steps.map((step, stepIdx) => (
            <li key={step} className="flex items-start gap-3 rounded-xl border border-border-main bg-bg-secondary/45 px-4 py-3 text-xs leading-relaxed text-text-main">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-primary text-[10px] font-bold text-accent-primary-fg">
                {stepIdx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-xl border border-accent-primary/25 bg-accent-soft/50 p-4 text-xs">
        <p className="font-bold text-text-main">Expected outcome</p>
        <p className="mt-1 leading-relaxed text-text-secondary">{article.expectedOutcome}</p>
      </section>

      {relatedArticles.length > 0 && (
        <section className="space-y-2 border-t border-border-main pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">Related guides</h3>
          <div className="flex flex-wrap gap-2">
            {relatedArticles.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectArticle(rel.id)}
                className="min-h-[36px] rounded-full border border-border-main bg-bg-secondary px-3 text-xs font-medium text-text-main transition-colors hover:border-accent-primary hover:text-accent-primary"
              >
                {rel.title}
              </button>
            ))}
          </div>
        </section>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-4">
        {prevArticle ? (
          <Button type="button" variant="outline" size="sm" onClick={() => onSelectArticle(prevArticle.id)}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> {prevArticle.title}
          </Button>
        ) : <span />}
        {nextArticle && (
          <Button type="button" variant="secondary" size="sm" onClick={() => onSelectArticle(nextArticle.id)}>
            {nextArticle.title} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        )}
      </footer>
    </article>
  );
}
