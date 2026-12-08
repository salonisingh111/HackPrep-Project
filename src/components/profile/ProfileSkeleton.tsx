export function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-bg-main p-6 lg:p-8" aria-busy="true" aria-label="Loading profile">
      <div className="mx-auto max-w-[1320px] space-y-6">
        <div className="h-44 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
        <div className="h-24 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
        <div className="h-80 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
      </div>
    </div>
  );
}
