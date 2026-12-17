import type { RateLimitMeta } from "./types";

interface BucketEntry {
  timestamps: number[];
}

const VALIDATOR_WINDOW_MS = 60_000;
const VALIDATOR_MAX_PER_WINDOW = 8;
const userBuckets = new Map<string, BucketEntry>();

export function checkValidatorRateLimit(userId: string): {
  isAllowed: boolean;
  retryAfterSec: number;
  meta: RateLimitMeta;
} {
  const now = Date.now();
  const cutoff = now - VALIDATOR_WINDOW_MS;
  const entry = userBuckets.get(userId) ?? { timestamps: [] };

  const active = entry.timestamps.filter((t) => t > cutoff);
  const oldest = active[0] ?? now;
  const resetAt = new Date(oldest + VALIDATOR_WINDOW_MS).toISOString();

  if (active.length >= VALIDATOR_MAX_PER_WINDOW) {
    const retryAfterSec = Math.max(1, Math.ceil((oldest + VALIDATOR_WINDOW_MS - now) / 1000));
    userBuckets.set(userId, { timestamps: active });
    return {
      isAllowed: false,
      retryAfterSec,
      meta: {
        limit: VALIDATOR_MAX_PER_WINDOW,
        remaining: 0,
        resetAt,
      },
    };
  }

  active.push(now);
  userBuckets.set(userId, { timestamps: active });
  return {
    isAllowed: true,
    retryAfterSec: 0,
    meta: {
      limit: VALIDATOR_MAX_PER_WINDOW,
      remaining: Math.max(0, VALIDATOR_MAX_PER_WINDOW - active.length),
      resetAt,
    },
  };
}
