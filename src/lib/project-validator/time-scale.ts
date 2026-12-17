import type { BuildPlanUnit, ValidatorBuildPhase } from "./types";

export interface DerivedBuildTimeScale {
  unit: BuildPlanUnit;
  total: number;
  label: string;
}

const DEFAULT_SCALE: DerivedBuildTimeScale = {
  unit: "days",
  total: 14,
  label: "2 weeks",
};

/**
 * Derive build-plan unit ("hours" | "days") and total numeric span
 * strictly from the user's entered development time string.
 */
export function parseDevelopmentTime(rawTime: string): DerivedBuildTimeScale {
  const clean = rawTime.trim();
  if (!clean) return DEFAULT_SCALE;

  const lower = clean.toLowerCase();
  const normalized = lower.replace(/[–—]/g, "-");

  if (normalized === "24-48 hours" || normalized === "24-48h") {
    return { unit: "hours", total: 48, label: "48 hours" };
  }
  if (normalized === "1 week") {
    return { unit: "days", total: 7, label: "1 week" };
  }
  if (normalized === "2 weeks") {
    return { unit: "days", total: 14, label: "2 weeks" };
  }
  if (normalized === "1 month") {
    return { unit: "days", total: 30, label: "1 month" };
  }

  const rangeMatch = normalized.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|days?|d|weeks?|wks?|w|months?|mos?|m)\b/);
  if (rangeMatch) {
    const upper = Number(rangeMatch[2]);
    return scaleFromNumberAndUnit(upper, rangeMatch[3], clean);
  }

  const singleMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|days?|d|weeks?|wks?|w|months?|mos?|m)\b/);
  if (singleMatch) {
    const amount = Number(singleMatch[1]);
    return scaleFromNumberAndUnit(amount, singleMatch[2], clean);
  }

  if (lower.includes("hour") || lower.includes("hackathon") || lower.includes("weekend")) {
    return { unit: "hours", total: 48, label: clean };
  }
  if (lower.includes("week")) {
    return { unit: "days", total: 14, label: clean };
  }
  if (lower.includes("month")) {
    return { unit: "days", total: 30, label: clean };
  }

  return { unit: "days", total: 14, label: clean };
}

function scaleFromNumberAndUnit(
  amount: number,
  unitToken: string,
  originalLabel: string
): DerivedBuildTimeScale {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 14;
  if (unitToken.startsWith("h")) {
    const total = Math.max(4, Math.min(240, Math.round(safeAmount)));
    return { unit: "hours", total, label: `${total} hours` };
  }
  if (unitToken.startsWith("w")) {
    const total = Math.max(7, Math.min(180, Math.round(safeAmount * 7)));
    return { unit: "days", total, label: originalLabel };
  }
  if (unitToken.startsWith("m")) {
    const total = Math.max(14, Math.min(365, Math.round(safeAmount * 30)));
    return { unit: "days", total, label: originalLabel };
  }
  const total = Math.max(1, Math.min(180, Math.round(safeAmount)));
  return { unit: "days", total, label: `${total} ${total === 1 ? "day" : "days"}` };
}

export interface BuildPlanValidationResult {
  phases: ValidatorBuildPhase[];
  wasRepaired: boolean;
  error: string | null;
}

/**
 * Validates build plan phases against the user's derived time scale.
 * Repairs minor overlaps/ordering issues deterministically; rejects broken plans.
 */
export function validateAndRepairBuildPlan(
  rawPhases: unknown[],
  scale: DerivedBuildTimeScale,
  allowLegacyRepair = true
): BuildPlanValidationResult {
  const parsed = rawPhases
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
    .map((p) => parseSinglePhase(p, scale.unit))
    .filter((p): p is ParsedPhase => p !== null);

  if (parsed.length < 2) {
    return { phases: [], wasRepaired: false, error: "Expected at least 2 valid build_plan phases." };
  }

  let hasInvalidBounds = parsed.some(
    (p) => p.start < 0 || p.end <= p.start || p.end > scale.total
  );

  // Check if all phases are identical (e.g. model repeated same bar)
  const uniqueSpans = new Set(parsed.map((p) => `${p.start}:${p.end}`));
  if (uniqueSpans.size === 1 && parsed.length >= 2) {
    if (!allowLegacyRepair) {
      return { phases: [], wasRepaired: false, error: "Build plan phases must not share identical start/end bars." };
    }
    return {
      phases: distributeSequentially(parsed.map((p) => p.phase), scale),
      wasRepaired: true,
      error: null,
    };
  }

  const ordered = [...parsed].sort((a, b) => a.start - b.start || a.end - b.end);
  const isSequentialNoOverlap = ordered.every(
    (p, idx) =>
      p.start >= 0 &&
      p.end > p.start &&
      p.end <= scale.total &&
      (idx === 0 || p.start >= ordered[idx - 1].end)
  );

  if (!hasInvalidBounds && isSequentialNoOverlap) {
    return {
      phases: ordered.map((p) => ({
        phase: p.phase,
        start: p.start,
        end: p.end,
        unit: scale.unit,
      })),
      wasRepaired: false,
      error: null,
    };
  }

  if (!allowLegacyRepair) {
    return {
      phases: [],
      wasRepaired: false,
      error: `Build plan must contain ordered non-overlapping phases inside 0..${scale.total} ${scale.unit}.`,
    };
  }

  // Deterministic proportional scaling & non-overlapping repair
  const maxRawEnd = Math.max(...parsed.map((p) => Math.max(p.end, p.start + 1)), scale.total);
  const needsRescale = parsed.some((p) => p.end > scale.total);
  if (needsRescale && maxRawEnd > 0) {
    const ratio = scale.total / maxRawEnd;
    let cursor = 0;
    const rescaled: ValidatorBuildPhase[] = [];
    for (let i = 0; i < parsed.length; i++) {
      const remaining = parsed.length - i;
      const rawDur = Math.max(1, Math.round((parsed[i].end - parsed[i].start) * ratio));
      const maxEndAllowed = scale.total - (remaining - 1);
      const start = Math.min(cursor, maxEndAllowed - 1);
      const proposedEnd = i === parsed.length - 1 ? scale.total : Math.min(maxEndAllowed, start + rawDur);
      const end = Math.max(start + 1, proposedEnd);
      rescaled.push({ phase: parsed[i].phase, start, end, unit: scale.unit });
      cursor = end;
    }
    return { phases: rescaled, wasRepaired: true, error: null };
  }

  // Clamp/sequence slightly overlapping phases within scale.total
  const repaired = distributeWithWeights(ordered, scale);
  return { phases: repaired, wasRepaired: true, error: null };
}

interface ParsedPhase {
  phase: string;
  start: number;
  end: number;
}

function parseSinglePhase(obj: Record<string, unknown>, defaultUnit: BuildPlanUnit): ParsedPhase | null {
  const phase = typeof obj.phase === "string" ? obj.phase.trim().slice(0, 140) : "";
  if (!phase) return null;

  const hasModern = obj.start !== undefined && obj.end !== undefined;
  const startRaw = hasModern ? Number(obj.start) : Number(obj.start_day);
  const endRaw = hasModern ? Number(obj.end) : Number(obj.end_day);
  if (!Number.isFinite(startRaw) || !Number.isFinite(endRaw)) return null;

  // Legacy DB rows used 1-based inclusive start_day/end_day
  const start = hasModern ? Math.max(0, Math.round(startRaw)) : Math.max(0, Math.round(startRaw) - 1);
  const end = hasModern ? Math.round(endRaw) : Math.max(start + 1, Math.round(endRaw));

  if (defaultUnit === "hours" && !hasModern && obj.start_day !== undefined) {
    return { phase, start, end };
  }
  return { phase, start, end };
}

function distributeSequentially(labels: string[], scale: DerivedBuildTimeScale): ValidatorBuildPhase[] {
  const count = labels.length;
  const minSlice = Math.max(1, Math.floor(scale.total / count));
  let cursor = 0;
  return labels.map((phase, idx) => {
    const start = cursor;
    const end = idx === count - 1 ? scale.total : Math.min(scale.total - (count - 1 - idx), start + minSlice);
    cursor = end;
    return { phase, start, end, unit: scale.unit };
  });
}

function distributeWithWeights(phases: ParsedPhase[], scale: DerivedBuildTimeScale): ValidatorBuildPhase[] {
  if (scale.total < phases.length) {
    return distributeSequentially(phases.slice(0, Math.max(2, scale.total)).map((p) => p.phase), scale);
  }
  const weights = phases.map((p) => Math.max(1, p.end - p.start));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  let cursor = 0;

  return phases.map((p, idx) => {
    const remainingSlots = phases.length - 1 - idx;
    const maxEnd = scale.total - remainingSlots;
    const proportional = Math.max(1, Math.round((weights[idx] / totalWeight) * scale.total));
    const start = Math.min(cursor, maxEnd - 1);
    const end = idx === phases.length - 1 ? scale.total : Math.max(start + 1, Math.min(maxEnd, start + proportional));
    cursor = end;
    return { phase: p.phase, start, end, unit: scale.unit };
  });
}
