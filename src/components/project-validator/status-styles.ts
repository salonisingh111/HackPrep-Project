import type { ElementType } from "react";
import { AlertTriangle, CheckCircle2, Minus, ShieldAlert } from "lucide-react";

export type UnifiedStatusTone = "ready" | "tight" | "blocked" | "not_assessed";

export interface StatusVisualConfig {
  tone: UnifiedStatusTone;
  badgeClass: string;
  barClass: string;
  headingClass: string;
  icon: ElementType;
}

export const STATUS_VISUAL_MAP: Record<UnifiedStatusTone, StatusVisualConfig> = {
  ready: {
    tone: "ready",
    badgeClass:
      "border-emerald-600/35 bg-emerald-500/12 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/15 dark:text-emerald-200",
    barClass: "bg-emerald-600 dark:bg-emerald-400",
    headingClass: "text-emerald-700 dark:text-emerald-300",
    icon: CheckCircle2,
  },
  tight: {
    tone: "tight",
    badgeClass: "border-warning-border bg-warning-bg text-warning-text",
    barClass: "bg-amber-600 dark:bg-amber-400",
    headingClass: "text-warning-text",
    icon: AlertTriangle,
  },
  blocked: {
    tone: "blocked",
    badgeClass: "border-danger-border bg-danger-bg text-danger-text",
    barClass: "bg-rose-600 dark:bg-rose-400",
    headingClass: "text-danger-text",
    icon: ShieldAlert,
  },
  not_assessed: {
    tone: "not_assessed",
    badgeClass: "border-border-main bg-bg-secondary text-text-secondary",
    barClass: "bg-text-muted/40",
    headingClass: "text-text-secondary",
    icon: Minus,
  },
};

export function toneFromReadinessLevel(level: 1 | 2 | 3 | null): UnifiedStatusTone {
  if (level === null) return "not_assessed";
  if (level === 3) return "ready";
  if (level === 2) return "tight";
  return "blocked";
}

export function toneFromFeasibilityStatus(
  status: "workable" | "tight" | "needs_attention"
): UnifiedStatusTone {
  if (status === "workable") return "ready";
  if (status === "tight") return "tight";
  return "blocked";
}

export function toneFromJudgingStatus(
  status: "covered" | "partly" | "not_covered"
): UnifiedStatusTone {
  if (status === "covered") return "ready";
  if (status === "partly") return "tight";
  return "blocked";
}

export function toneFromRiskSeverity(severity: "low" | "medium" | "high"): UnifiedStatusTone {
  if (severity === "low") return "ready";
  if (severity === "medium") return "tight";
  return "blocked";
}
