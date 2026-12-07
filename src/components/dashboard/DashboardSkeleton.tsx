export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#050B09] p-6 lg:p-8" aria-busy="true" aria-label="Loading dashboard">
      <div className="mx-auto max-w-[1360px] space-y-6">
        <div className="h-36 animate-pulse rounded-2xl border border-[#9BEBC7]/10 bg-[#101B16]/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-[#9BEBC7]/10 bg-[#101B16]/70"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-[#9BEBC7]/10 bg-[#101B16]/70" />
      </div>
    </div>
  );
}
