"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookOpen, ExternalLink, Plus, Search, Trash2, Trophy } from "lucide-react";
import type { HackathonWinnerItem, PublicResourceItem, ResourceBookmarkItem } from "@/lib/resources/server";
import { emitNotificationsUpdated } from "@/lib/notifications/client";
import { Button } from "@/components/ui/button";
import { ContextualHelpLink } from "@/components/ui/ContextualHelpLink";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All Resources", "APIs", "Frameworks", "Datasets", "Hackathon Archive"] as const;

interface ResourceHubClientProps {
  resources: PublicResourceItem[];
  winners: HackathonWinnerItem[];
  bookmarks: ResourceBookmarkItem[];
}

export function ResourceHubClient({ resources, winners, bookmarks }: ResourceHubClientProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string>("All Resources");
  const [title, setTitle] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const qLower = query.trim().toLowerCase();
  const isArchiveOnly = category === "Hackathon Archive";
  const showResources = !isArchiveOnly;
  const showArchive = category === "All Resources" || isArchiveOnly;
  const filteredResources = resources.filter((r) => {
    const catOk = category === "All Resources" || r.category.toLowerCase() === category.toLowerCase();
    const qOk = !qLower || `${r.title} ${r.description} ${r.category}`.toLowerCase().includes(qLower);
    return catOk && qOk;
  });
  const filteredWinners = winners.filter((w) => {
    if (!qLower) return true;
    return `${w.projectName} ${w.hackathonName} ${w.problemStatement} ${w.techStack.join(" ")}`.toLowerCase().includes(qLower);
  });
  const filteredBookmarks = bookmarks.filter((b) => {
    if (!qLower) return true;
    return `${b.title} ${b.category} ${b.url}`.toLowerCase().includes(qLower);
  });

  const saveBookmark = async (payload: { title: string; url: string; category: string; resourceId?: string; resourceKey?: string }) => {
    setErrorMsg(null);
    const res = await fetch("/api/resources/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { error: string | null };
    if (!res.ok || json.error) { setErrorMsg(json.error ?? "Failed to save bookmark."); return; }
    setTitle("");
    setUrl("");
    emitNotificationsUpdated();
    router.refresh();
  };

  const removeBookmark = async (id: string) => {
    const res = await fetch("/api/resources/bookmarks", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) { setErrorMsg("Failed to remove bookmark."); return; }
    emitNotificationsUpdated();
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-6">
      <section className="hp-fade-up rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-text-main">
              Resource <span className="hp-gradient-text">Hub</span>
            </h1>
            <p className="mt-1 text-sm text-text-secondary">Browse helpful APIs, frameworks, datasets, past hackathon winners, and save your own links.</p>
          </div>
          <ContextualHelpLink articleId="resource-developer" label="Guide" />
        </div>
        <div className="relative mt-4 max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search resources" placeholder="Search APIs, SDKs, datasets, or winning projects..." className="pl-9" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button key={cat} type="button" onClick={() => setCategory(cat)} className={cn("min-h-[36px] rounded-full border px-3 text-xs font-medium transition-all duration-150 active:scale-[0.97]", category === cat ? "border-accent-primary/45 bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main")}>{cat}</button>
          ))}
        </div>
      </section>

      {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs text-danger-text">{errorMsg}</p>}

      <section className="hp-fade-up hp-stagger-1 space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-main"><Bookmark className="h-4 w-4 text-accent-primary" /> Saved Resource Bookmarks ({filteredBookmarks.length})</div>
        <form onSubmit={(e) => { e.preventDefault(); void saveBookmark({ title, url, category: "Custom" }); }} className="grid gap-3 sm:grid-cols-[1fr_1.2fr_auto]">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Bookmark title..." aria-label="Bookmark title" />
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://docs.example.com" aria-label="Bookmark URL" />
          <Button type="submit" variant="secondary" disabled={!title.trim()}><Plus className="h-4 w-4" /> Save Bookmark</Button>
        </form>
        {filteredBookmarks.length > 0 ? (
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {filteredBookmarks.map((bm) => (
              <li key={bm.id} className="hp-card-interactive flex items-center justify-between gap-2 rounded-xl border border-border-main bg-bg-secondary p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text-main">{bm.title}</p>
                  {bm.url && <a href={bm.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent-primary hover:underline">Open link <ExternalLink className="h-3 w-3" /></a>}
                </div>
                <button type="button" onClick={() => void removeBookmark(bm.id)} aria-label={`Remove ${bm.title}`} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-card hover:text-danger-text"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        ) : <p className="text-xs text-text-muted">{bookmarks.length > 0 ? "No bookmarks match your search." : "No saved bookmarks yet — add a quick reference link above."}</p>}
      </section>

      <section className={cn("hp-fade-up hp-stagger-2 grid gap-6", showResources && showArchive ? "lg:grid-cols-2" : "grid-cols-1")}>
        {showResources && (
          <div className="space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-base font-semibold text-text-main"><BookOpen className="h-5 w-5 text-accent-primary" /> Curated Developer Resources ({filteredResources.length})</div>
            {filteredResources.length > 0 ? filteredResources.map((r) => (
              <div key={r.id} className="hp-card-interactive flex items-start justify-between gap-3 rounded-xl border border-border-main bg-bg-secondary p-3.5">
                <div><p className="text-sm font-semibold text-text-main">{r.title}</p><p className="text-xs text-text-secondary">{r.description}</p></div>
                <Button type="button" size="sm" variant="ghost" aria-label={`Bookmark ${r.title}`} onClick={() => void saveBookmark({ title: r.title, url: r.url, category: r.category, resourceId: r.id, resourceKey: `res:${r.id}` })}><Bookmark className="h-3.5 w-3.5" /></Button>
              </div>
            )) : <p className="text-xs text-text-secondary">{resources.length > 0 ? "No resources match your search or category." : "Curated developer APIs, SDKs, and datasets will appear here once published. You can still save your own links above."}</p>}
          </div>
        )}

        {showArchive && (
          <div id="hackathon-archive" className="space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-base font-semibold text-text-main"><Trophy className="h-5 w-5 text-accent-primary" /> Hackathon Winners Archive ({filteredWinners.length})</div>
            {filteredWinners.length > 0 ? filteredWinners.map((w) => (
              <div key={w.id} className="hp-card-interactive rounded-xl border border-border-main bg-bg-secondary p-3.5">
                <p className="text-sm font-semibold text-text-main">{w.projectName} ({w.year})</p>
                <p className="text-xs text-text-secondary">{w.hackathonName} · {w.problemStatement}</p>
              </div>
            )) : <p className="text-xs text-text-secondary">{winners.length > 0 ? "No winning projects match your search." : "Featured past hackathon projects will appear here soon for inspiration."}</p>}
          </div>
        )}
      </section>
    </div>
  );
}
