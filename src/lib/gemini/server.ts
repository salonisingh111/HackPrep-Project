import "server-only";
import { GoogleGenAI } from "@google/genai";
import {
  GeminiAllKeysRateLimitedError,
  type GeminiKeyPoolSnapshot,
  StickyRoundRobinKeyPool,
  parseGeminiApiKeys,
} from "./key-pool";

export { GeminiAllKeysRateLimitedError };

export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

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
  return new GoogleGenAI({ apiKey: activeKey });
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
    const ai = new GoogleGenAI({ apiKey });
    return runner(ai);
  });
}
