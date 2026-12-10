const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 6;

const userBuckets = new Map<string, number[]>();

export function checkDiscoveryRateLimit(
  userId: string,
  nowMs = Date.now()
): { isAllowed: boolean; retryAfterSec: number } {
  const recent = (userBuckets.get(userId) ?? []).filter((ts) => nowMs - ts < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (nowMs - oldest)) / 1000));
    userBuckets.set(userId, recent);
    return { isAllowed: false, retryAfterSec };
  }
  recent.push(nowMs);
  userBuckets.set(userId, recent);
  return { isAllowed: true, retryAfterSec: 0 };
}

export function resetDiscoveryRateLimitForTests(userId?: string) {
  if (userId) {
    userBuckets.delete(userId);
  } else {
    userBuckets.clear();
  }
}
