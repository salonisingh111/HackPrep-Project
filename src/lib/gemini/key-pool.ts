export interface GeminiKeyPoolSnapshot {
  totalKeys: number;
  activeIndex: number;
  readyCount: number;
  coolingDownIndices: number[];
}

export class GeminiAllKeysRateLimitedError extends Error {
  readonly retryAfterSec: number;

  constructor(retryAfterSec: number) {
    super(`GEMINI_ALL_KEYS_RATE_LIMITED:${retryAfterSec}`);
    this.name = "GeminiAllKeysRateLimitedError";
    this.retryAfterSec = retryAfterSec;
  }
}

const DEFAULT_COOLDOWN_MS = 60_000;
const MIN_COOLDOWN_MS = 5_000;
const MAX_COOLDOWN_MS = 3_600_000;

/**
 * Parses Gemini API keys from server environment variables in priority order:
 * 1. GEMINI_API_KEYS (comma, semicolon, or whitespace separated)
 * 2. GEMINI_API_KEY_1 .. GEMINI_API_KEY_20
 * 3. GEMINI_API_KEY (single key fallback)
 */
export function parseGeminiApiKeys(
  env: Record<string, string | undefined>
): string[] {
  const orderedKeys: string[] = [];
  const seen = new Set<string>();

  const addKey = (raw: string | undefined): void => {
    const trimmed = raw?.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    orderedKeys.push(trimmed);
  };

  const multi = env.GEMINI_API_KEYS;
  if (multi) {
    for (const part of multi.split(/[\s,;]+/)) {
      addKey(part);
    }
  }

  for (let i = 1; i <= 20; i += 1) {
    addKey(env[`GEMINI_API_KEY_${i}`]);
  }

  addKey(env.GEMINI_API_KEY);

  return orderedKeys;
}

/**
 * Detects HTTP 429 / quota / rate-limit errors thrown by the Google Gen AI SDK or fetch layer.
 */
export function isGeminiLimitError(err: unknown): boolean {
  if (typeof err === "object" && err !== null) {
    const record = err as Record<string, unknown>;
    if (record.status === 429 || record.code === 429) {
      return true;
    }
    const nestedError =
      typeof record.error === "object" && record.error !== null
        ? (record.error as Record<string, unknown>)
        : null;
    if (
      nestedError &&
      (nestedError.code === 429 || nestedError.status === "RESOURCE_EXHAUSTED")
    ) {
      return true;
    }
  }

  const message =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : JSON.stringify(err ?? "");
  const lower = message.toLowerCase();

  return (
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("rate limit") ||
    lower.includes("rate_limit") ||
    lower.includes("too many requests") ||
    lower.includes("quota")
  );
}

/**
 * Extracts a retry/refill delay in milliseconds when provided by Gemini API error text.
 */
export function extractRetryDelayMs(
  err: unknown,
  fallbackCooldownMs: number = DEFAULT_COOLDOWN_MS
): number {
  const message =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : JSON.stringify(err ?? "");

  const match =
    message.match(/retry\s+in\s+(\d+(?:\.\d+)?)s/i) ??
    message.match(/retryDelay["']?\s*[:=]\s*["']?(\d+(?:\.\d+)?)s/i) ??
    message.match(/retry-after["']?\s*[:=]\s*(\d+(?:\.\d+)?)/i);

  if (match && match[1]) {
    const seconds = Number(match[1]);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(MAX_COOLDOWN_MS, Math.max(MIN_COOLDOWN_MS, Math.ceil(seconds * 1000)));
    }
  }

  return Math.min(MAX_COOLDOWN_MS, Math.max(MIN_COOLDOWN_MS, fallbackCooldownMs));
}

export interface StickyRoundRobinPoolOptions {
  defaultCooldownMs?: number;
  nowFn?: () => number;
}

/**
 * Sticky round-robin API key pool:
 * - Always keeps using the active key while it has capacity.
 * - Never switches away mid-stream just because an earlier key refilled.
 * - Only advances round-robin to the next ready (unused or refilled) key when
 *   the active key hits a rate/quota limit.
 */
export class StickyRoundRobinKeyPool {
  private readonly keys: readonly string[];
  private readonly cooldownUntilMs: number[];
  private activeIndex: number;
  private readonly defaultCooldownMs: number;
  private readonly nowFn: () => number;

  constructor(keys: readonly string[], options: StickyRoundRobinPoolOptions = {}) {
    this.keys = [...keys];
    this.cooldownUntilMs = new Array<number>(this.keys.length).fill(0);
    this.activeIndex = 0;
    this.defaultCooldownMs = options.defaultCooldownMs ?? DEFAULT_COOLDOWN_MS;
    this.nowFn = options.nowFn ?? (() => Date.now());
  }

  get size(): number {
    return this.keys.length;
  }

  getSnapshot(): GeminiKeyPoolSnapshot {
    const now = this.nowFn();
    const coolingDownIndices: number[] = [];
    for (let i = 0; i < this.keys.length; i += 1) {
      if (this.cooldownUntilMs[i] > now) {
        coolingDownIndices.push(i);
      }
    }
    return {
      totalKeys: this.keys.length,
      activeIndex: this.activeIndex,
      readyCount: this.keys.length - coolingDownIndices.length,
      coolingDownIndices,
    };
  }

  private findNextReadyIndex(
    startIndex: number,
    now: number,
    attempted: Set<number>
  ): number {
    const total = this.keys.length;
    for (let offset = 0; offset < total; offset += 1) {
      const idx = (startIndex + offset) % total;
      if (attempted.has(idx)) continue;
      if (this.cooldownUntilMs[idx] <= now) {
        return idx;
      }
    }
    return -1;
  }

  private computeRetryAfterSec(now: number): number {
    let earliestReady = Number.POSITIVE_INFINITY;
    for (const until of this.cooldownUntilMs) {
      if (until > now && until < earliestReady) {
        earliestReady = until;
      }
    }
    if (!Number.isFinite(earliestReady)) {
      return Math.max(1, Math.ceil(this.defaultCooldownMs / 1000));
    }
    return Math.max(1, Math.ceil((earliestReady - now) / 1000));
  }

  async execute<T>(
    runner: (apiKey: string, keyIndex: number) => Promise<T>
  ): Promise<T> {
    if (this.keys.length === 0) {
      throw new Error("GEMINI_API_KEYS_NOT_CONFIGURED");
    }

    const attempted = new Set<number>();

    while (attempted.size < this.keys.length) {
      const now = this.nowFn();
      const candidateIndex = this.findNextReadyIndex(this.activeIndex, now, attempted);

      if (candidateIndex === -1) {
        throw new GeminiAllKeysRateLimitedError(this.computeRetryAfterSec(now));
      }

      attempted.add(candidateIndex);

      try {
        const result = await runner(this.keys[candidateIndex], candidateIndex);
        this.activeIndex = candidateIndex;
        return result;
      } catch (err) {
        if (!isGeminiLimitError(err)) {
          throw err;
        }

        const failNow = this.nowFn();
        const cooldownMs = extractRetryDelayMs(err, this.defaultCooldownMs);
        this.cooldownUntilMs[candidateIndex] = Math.max(
          this.cooldownUntilMs[candidateIndex],
          failNow + cooldownMs
        );
        this.activeIndex = (candidateIndex + 1) % this.keys.length;
      }
    }

    throw new GeminiAllKeysRateLimitedError(this.computeRetryAfterSec(this.nowFn()));
  }
}
