export default function BlueprintNewLoading() {
  return (
    <div className="mx-auto max-w-[920px] space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-2 border-b border-border-main pb-4">
        <div className="h-7 w-64 animate-pulse rounded-lg bg-bg-secondary" />
        <div className="h-4 w-80 animate-pulse rounded-lg bg-bg-secondary" />
      </div>
      <div className="flex gap-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-6 w-24 animate-pulse rounded-full bg-bg-secondary" />
        ))}
      </div>
      <div className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 sm:p-8">
        <div className="h-6 w-48 animate-pulse rounded-lg bg-bg-secondary" />
        <div className="h-16 w-full animate-pulse rounded-xl bg-bg-secondary" />
        <div className="h-11 w-44 animate-pulse rounded-lg bg-bg-secondary" />
      </div>
    </div>
  );
}
