import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  count: number;
  detail: string;
  icon: LucideIcon;
}

export function StatCard({ label, count, detail, icon: Icon }: StatCardProps) {
  return (
    <div className="group rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#62E6AE]/45">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#A5B0AA]">
          {label}
        </span>
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#62E6AE]/25 bg-[#0B1511] text-[#62E6AE] transition-colors duration-150 group-hover:border-[#62E6AE]/50 group-hover:bg-[#62E6AE]/12">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-[#F4F5F2]">{count}</p>
      <p className="mt-1 text-xs text-[#A5B0AA]">{detail}</p>
    </div>
  );
}
