export function WorkspaceHubSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading Project Workspace" className="mx-auto max-w-[1280px] space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
        <div className="space-y-2">
          <div className="h-8 w-52 animate-pulse rounded-lg bg-bg-secondary" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-bg-secondary" />
        </div>
        <div className="h-11 w-44 animate-pulse rounded-xl bg-bg-secondary" />
      </div>

      <div className="h-40 animate-pulse rounded-2xl border border-border-main bg-bg-card p-6" />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-2xl border border-border-main bg-bg-card p-6" />
        <div className="h-80 animate-pulse rounded-2xl border border-border-main bg-bg-card p-6" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl border border-border-main bg-bg-card" />
        ))}
      </div>
    </div>
  );
}
