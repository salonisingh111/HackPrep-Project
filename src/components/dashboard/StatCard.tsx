interface StatCardProps {
  label: string;
  count: number;
  highlight?: string;
  detail: string;
}

export function StatCard({ label, count, highlight, detail }: StatCardProps) {
  return (
    <div className="px-5 py-4">
      <p className="text-xs font-medium text-text-secondary">{label}</p>
      <p className="mt-1.5 text-[28px] leading-tight font-semibold tracking-tight tabular-nums text-text-main">
        {count}
      </p>
      <p className="mt-1 text-xs">
        {highlight && <span className="font-medium text-success-text">{highlight} </span>}
        <span className="text-text-muted">{detail}</span>
      </p>
    </div>
  );
}
