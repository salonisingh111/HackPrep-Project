import Link from "next/link";
import { Sparkles } from "lucide-react";

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-text-main transition-opacity duration-150 hover:opacity-90"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-primary/35 bg-bg-card text-accent-primary"
      >
        <Sparkles className="h-4 w-4" />
      </span>
      <span>HackPrep</span>
    </Link>
  );
}
