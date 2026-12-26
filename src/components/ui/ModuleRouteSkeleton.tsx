export function ModuleRouteSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading module" className="mx-auto max-w-[1280px] space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
        <div className="space-y-2">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-bg-secondary" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-bg-secondary" />
        </div>
        <div className="h-11 w-40 animate-pulse rounded-xl bg-bg-secondary" />
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-2xl border border-border-main bg-bg-card p-6" />
        ))}
      </div>

      <div className="h-64 animate-pulse rounded-2xl border border-border-main bg-bg-card p-6" />
    </div>
  );
}
