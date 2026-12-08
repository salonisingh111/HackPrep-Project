export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-bg-main p-6 lg:p-8" aria-busy="true" aria-label="Loading dashboard">
      <div className="mx-auto max-w-[1360px] space-y-6">
        <div className="h-36 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="h-32 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
      </div>
    </div>
  );
}
