import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";

interface ValidatorWorkflowStripProps {
  onContinueToBlueprint: () => void;
}

export function ValidatorWorkflowStrip({ onContinueToBlueprint }: ValidatorWorkflowStripProps) {
  return (
    <nav
      aria-label="Project Builder workflow"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-5 py-3 shadow-[var(--shadow-card)]"
    >
      <ol className="flex flex-wrap items-center gap-2 text-xs font-medium">
        <li>
          <Link
            href="/project-builder/idea-generator"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-text-secondary transition-colors duration-150 hover:text-accent-primary"
          >
            <Check className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            1. Idea Discovery
          </Link>
        </li>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <li>
          <span className="inline-flex min-h-[36px] items-center rounded-lg border border-accent-primary/35 bg-accent-soft px-3 font-semibold text-accent-primary">
            2. Project Validator
          </span>
        </li>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <li>
          <button
            type="button"
            onClick={onContinueToBlueprint}
            className="inline-flex min-h-[36px] items-center rounded-lg px-2 text-text-secondary transition-colors duration-150 hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            3. Technical Blueprint
          </button>
        </li>
      </ol>

      <span className="rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-[11px] font-medium text-text-secondary">
        AI guidance, not verified fact
      </span>
    </nav>
  );
}
