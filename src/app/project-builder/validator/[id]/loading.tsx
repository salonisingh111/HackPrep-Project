import { AppShell } from "@/components/app-shell/AppShell";

export default function ValidatorReportLoading() {
  return (
    <AppShell pageTitle="Project Validator" userName="Loading" userEmail="">
      <div className="mx-auto max-w-[1160px] space-y-6" aria-busy="true" aria-label="Loading validation report">
        <div className="h-14 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
        <div className="h-24 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
        <div className="h-64 animate-pulse rounded-2xl bg-[#172B22]/90" />
        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="hidden h-72 animate-pulse rounded-2xl border border-border-main bg-bg-card lg:block" />
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
            <div className="h-44 animate-pulse rounded-2xl border border-border-main bg-bg-card" />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
