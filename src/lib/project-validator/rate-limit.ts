const WINDOW_MS = 60_000;
const MAX_VALIDATIONS_PER_WINDOW = 8;

const validatorBuckets = new Map<string, number[]>();

export function checkValidatorRateLimit(
  userId: string,
  nowMs = Date.now()
): { isAllowed: boolean; retryAfterSec: number } {
  const recent = (validatorBuckets.get(userId) ?? []).filter((ts) => nowMs - ts < WINDOW_MS);
  if (recent.length >= MAX_VALIDATIONS_PER_WINDOW) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (nowMs - oldest)) / 1000));
    validatorBuckets.set(userId, recent);
    return { isAllowed: false, retryAfterSec };
  }
  recent.push(nowMs);
  validatorBuckets.set(userId, recent);
  return { isAllowed: true, retryAfterSec: 0 };
}
