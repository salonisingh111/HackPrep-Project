import "server-only";
import { GoogleGenAI, type GenerateContentParameters, type GenerateContentResponse } from "@google/genai";
import {
  GeminiAllKeysRateLimitedError,
  type GeminiKeyPoolSnapshot,
  GeminiTransientUnavailableError,
  StickyRoundRobinKeyPool,
  isGeminiTransientServerError,
  parseGeminiApiKeys,
} from "./key-pool";

export { GeminiAllKeysRateLimitedError, GeminiTransientUnavailableError };

export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

const GEMINI_MODEL_CHAIN = Array.from(
  new Set([
    GEMINI_MODEL,
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
    "gemini-3-flash-preview",
  ])
);

const PER_MODEL_TIMEOUT_MS = 20_000;

export interface GeminiConfigStatus {
  isConfigured: boolean;
  keyCount: number;
}

interface GlobalGeminiPoolState {
  signature: string;
  pool: StickyRoundRobinKeyPool;
}

const globalForGeminiPool = globalThis as typeof globalThis & {
  __hackprepGeminiPoolState?: GlobalGeminiPoolState;
};

function getConfiguredKeys(): string[] {
  return parseGeminiApiKeys(process.env);
}

function getGeminiKeyPool(): StickyRoundRobinKeyPool {
  const keys = getConfiguredKeys();
  const signature = keys.join("|");
  const cooldownRaw = Number(process.env.GEMINI_KEY_COOLDOWN_MS);
  const defaultCooldownMs =
    Number.isFinite(cooldownRaw) && cooldownRaw >= 5_000 ? cooldownRaw : 60_000;

  if (
    !globalForGeminiPool.__hackprepGeminiPoolState ||
    globalForGeminiPool.__hackprepGeminiPoolState.signature !== signature
  ) {
    globalForGeminiPool.__hackprepGeminiPoolState = {
      signature,
      pool: new StickyRoundRobinKeyPool(keys, { defaultCooldownMs }),
    };
  }

  return globalForGeminiPool.__hackprepGeminiPoolState.pool;
}

export function getGeminiConfigStatus(): GeminiConfigStatus {
  const keys = getConfiguredKeys();
  return {
    isConfigured: keys.length > 0,
    keyCount: keys.length,
  };
}

export function getGeminiKeyPoolSnapshot(): GeminiKeyPoolSnapshot {
  return getGeminiKeyPool().getSnapshot();
}

/**
 * Creates a server-side Google Gen AI SDK client using the currently active key.
 * Throws explicitly when no Gemini API key is configured.
 */
export function createGeminiServerClient(): GoogleGenAI {
  const keys = getConfiguredKeys();
  if (keys.length === 0) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }

  const snapshot = getGeminiKeyPool().getSnapshot();
  const activeKey = keys[snapshot.activeIndex] ?? keys[0];
  return new GoogleGenAI({ apiKey: activeKey, httpOptions: { timeout: PER_MODEL_TIMEOUT_MS } });
}

/**
 * Races an async Gemini SDK call against a deadline timestamp and clears the timer on settle.
 */
export async function withGeminiTimeout<T>(
  promise: Promise<T>,
  deadlineMs: number
): Promise<T> {
  const remainingMs = deadlineMs - Date.now();
  if (remainingMs <= 0) {
    throw new Error("GEMINI_TIMEOUT");
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), remainingMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

/**
 * Executes a Gemini SDK call with sticky round-robin key rotation:
 * keeps using the active key until it hits a rate/quota limit, then shifts to
 * the next unused or refilled key and retries automatically.
 */
export async function runWithGeminiRotation<T>(
  runner: (ai: GoogleGenAI) => Promise<T>
): Promise<T> {
  const keys = getConfiguredKeys();
  if (keys.length === 0) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }

  const pool = getGeminiKeyPool();
  return pool.execute((apiKey) => {
    const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: PER_MODEL_TIMEOUT_MS } });
    return runner(ai);
  });
}

function isModelNotFoundError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return msg.includes("404") || msg.toLowerCase().includes("not found");
}

/**
 * Calls generateContent through sticky round-robin key rotation with fallback across
 * compatible Gemini models whenever a model experiences a temporary 503 demand spike.
 */
export async function generateWithGeminiRotation(
  requestConfig: Omit<GenerateContentParameters, "model">,
  deadlineMs: number
): Promise<GenerateContentResponse> {
  return runWithGeminiRotation(async (ai) => {
    let lastTransientError: unknown = null;

    for (const model of GEMINI_MODEL_CHAIN) {
      const remainingMs = deadlineMs - Date.now();
      if (remainingMs <= 0) {
        throw lastTransientError ?? new Error("GEMINI_TIMEOUT");
      }

      const attemptDeadlineMs = Math.min(deadlineMs, Date.now() + PER_MODEL_TIMEOUT_MS);
      try {
        return await withGeminiTimeout(
          ai.models.generateContent({ ...requestConfig, model }),
          attemptDeadlineMs
        );
      } catch (err) {
        if (isGeminiTransientServerError(err) || isModelNotFoundError(err)) {
          lastTransientError = err;
          continue;
        }
        if (err instanceof Error && err.message === "GEMINI_TIMEOUT" && deadlineMs - Date.now() > 3_000) {
          lastTransientError = err;
          continue;
        }
        throw err;
      }
    }

    throw lastTransientError ?? new GeminiTransientUnavailableError();
  });
}
