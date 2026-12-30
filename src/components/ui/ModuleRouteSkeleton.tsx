export function ModuleRouteSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading module" className="hp-fade-up mx-auto max-w-[1280px] space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-main pb-5">
        <div className="space-y-2">
          <div className="hp-shimmer h-8 w-56 rounded-lg" />
          <div className="hp-shimmer h-4 w-80 max-w-full rounded-lg" />
        </div>
        <div className="hp-shimmer h-11 w-40 rounded-xl" />
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="hp-shimmer h-44 rounded-2xl border border-border-main p-6" />
        ))}
      </div>

      <div className="hp-shimmer h-64 rounded-2xl border border-border-main p-6" />
    </div>
  );
}
