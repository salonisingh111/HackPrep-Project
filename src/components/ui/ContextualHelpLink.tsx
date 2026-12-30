import Link from "next/link";
import { HelpCircle } from "lucide-react";

interface ContextualHelpLinkProps {
  articleId: string;
  label?: string;
}

export function ContextualHelpLink({ articleId, label = "Help guide" }: ContextualHelpLinkProps) {
  return (
    <Link
      href={`/help?article=${encodeURIComponent(articleId)}`}
      aria-label={label}
      title={label}
      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-main bg-bg-secondary px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-accent-primary/45 hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      <HelpCircle className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
