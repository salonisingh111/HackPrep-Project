interface BlueprintLimitBucket {
  timestamps: number[];
}

const MINUTE_WINDOW_MS = 60_000;
const MINUTE_MAX = 8;
const DAILY_WINDOW_MS = 86_400_000;
const DAILY_MAX = 30;

const minuteBuckets = new Map<string, BlueprintLimitBucket>();
const dailyBuckets = new Map<string, BlueprintLimitBucket>();

export function checkBlueprintRateLimit(userId: string): {
  isAllowed: boolean;
  reason: "minute" | "daily" | null;
  retryAfterSec: number;
  resetAt: string;
} {
  const now = Date.now();
  const dayActive = (dailyBuckets.get(userId)?.timestamps ?? []).filter(
    (t) => t > now - DAILY_WINDOW_MS
  );
  if (dayActive.length >= DAILY_MAX) {
    const oldest = dayActive[0] ?? now;
    return {
      isAllowed: false,
      reason: "daily",
      retryAfterSec: Math.max(1, Math.ceil((oldest + DAILY_WINDOW_MS - now) / 1000)),
      resetAt: new Date(oldest + DAILY_WINDOW_MS).toISOString(),
    };
  }

  const minActive = (minuteBuckets.get(userId)?.timestamps ?? []).filter(
    (t) => t > now - MINUTE_WINDOW_MS
  );
  if (minActive.length >= MINUTE_MAX) {
    const oldest = minActive[0] ?? now;
    return {
      isAllowed: false,
      reason: "minute",
      retryAfterSec: Math.max(1, Math.ceil((oldest + MINUTE_WINDOW_MS - now) / 1000)),
      resetAt: new Date(oldest + MINUTE_WINDOW_MS).toISOString(),
    };
  }

  dayActive.push(now);
  minActive.push(now);
  dailyBuckets.set(userId, { timestamps: dayActive });
  minuteBuckets.set(userId, { timestamps: minActive });

  return {
    isAllowed: true,
    reason: null,
    retryAfterSec: 0,
    resetAt: new Date(now + MINUTE_WINDOW_MS).toISOString(),
  };
}
