import type { DiscoveryRateLimitMeta } from "./types";

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 6;

const userBuckets = new Map<string, number[]>();

export function checkDiscoveryRateLimit(
  userId: string,
  nowMs = Date.now()
): { isAllowed: boolean; retryAfterSec: number; meta: DiscoveryRateLimitMeta } {
  const recent = (userBuckets.get(userId) ?? []).filter((ts) => nowMs - ts < WINDOW_MS);
  const oldest = recent[0] ?? nowMs;
  const resetAt = new Date(oldest + WINDOW_MS).toISOString();

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (nowMs - oldest)) / 1000));
    userBuckets.set(userId, recent);
    return {
      isAllowed: false,
      retryAfterSec,
      meta: {
        limit: MAX_REQUESTS_PER_WINDOW,
        remaining: 0,
        windowSec: Math.round(WINDOW_MS / 1000),
        resetAt,
      },
    };
  }

  recent.push(nowMs);
  userBuckets.set(userId, recent);
  return {
    isAllowed: true,
    retryAfterSec: 0,
    meta: {
      limit: MAX_REQUESTS_PER_WINDOW,
      remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - recent.length),
      windowSec: Math.round(WINDOW_MS / 1000),
      resetAt: new Date((recent[0] ?? nowMs) + WINDOW_MS).toISOString(),
    },
  };
}

export function resetDiscoveryRateLimitForTests(userId?: string): void {
  if (userId) {
    userBuckets.delete(userId);
  } else {
    userBuckets.clear();
  }
}
