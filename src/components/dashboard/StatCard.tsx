import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  count: number;
  detail: string;
  icon: LucideIcon;
}

export function StatCard({ label, count, detail, icon: Icon }: StatCardProps) {
  return (
    <div className="group rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] transition-all duration-150 hover:-translate-y-0.5 hover:border-accent-primary/45">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {label}
        </span>
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent-primary/25 bg-bg-secondary text-accent-primary transition-colors duration-150 group-hover:border-accent-primary/50 group-hover:bg-accent-soft">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-text-main">{count}</p>
      <p className="mt-1 text-xs text-text-muted">{detail}</p>
    </div>
  );
}
