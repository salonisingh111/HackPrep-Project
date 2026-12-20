export default function WorkspaceTabLoading() {
  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <div className="h-36 animate-pulse rounded-2xl border border-border-main bg-bg-card p-6" />
      <div className="h-11 animate-pulse rounded-xl bg-bg-secondary" />
      <div className="grid gap-4 lg:grid-cols-3">
        {[1, 2, 3].map((col) => (
          <div key={col} className="space-y-3 rounded-2xl border border-border-main bg-bg-secondary/50 p-4">
            <div className="h-6 w-28 animate-pulse rounded-lg bg-bg-card" />
            <div className="h-24 animate-pulse rounded-xl bg-bg-card" />
            <div className="h-24 animate-pulse rounded-xl bg-bg-card" />
          </div>
        ))}
      </div>
    </div>
  );
}
