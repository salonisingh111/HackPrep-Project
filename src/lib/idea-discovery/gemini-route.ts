import { type Schema } from "@google/genai";
import { NextResponse } from "next/server";
import {
  GeminiAllKeysRateLimitedError,
  GeminiTransientUnavailableError,
  generateWithGeminiRotation,
} from "@/lib/gemini/server";

const REQUEST_TIMEOUT_MS = 45_000;

export async function runStructuredDiscoveryGemini(
  prompt: string,
  responseSchema: Schema
): Promise<string> {
  const deadlineMs = Date.now() + REQUEST_TIMEOUT_MS;
  const response = await generateWithGeminiRotation(
    {
      contents: prompt,
      config: {
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema,
      },
    },
    deadlineMs
  );

  if (!response.text) {
    throw new Error("GEMINI_EMPTY_RESPONSE");
  }
  return response.text;
}

export function mapDiscoveryGeminiError(err: unknown): NextResponse {
  if (err instanceof GeminiAllKeysRateLimitedError) {
    return NextResponse.json(
      {
        data: null,
        error: `All configured Gemini API keys reached their limit. Please wait ${err.retryAfterSec}s for refill and retry.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(err.retryAfterSec) },
      }
    );
  }

  if (err instanceof GeminiTransientUnavailableError) {
    return NextResponse.json(
      {
        data: null,
        error: "Gemini AI servers are experiencing high demand right now across your keys. Please wait a few seconds and click Retry.",
      },
      { status: 503 }
    );
  }

  const message = err instanceof Error ? err.message : "";
  if (message === "GEMINI_TIMEOUT") {
    return NextResponse.json(
      { data: null, error: "Gemini API timed out while generating ideas. Please retry." },
      { status: 504 }
    );
  }
  if (
    message.includes("429") ||
    message.toLowerCase().includes("rate") ||
    message.toLowerCase().includes("quota")
  ) {
    return NextResponse.json(
      { data: null, error: "Gemini API rate limit reached. Wait a moment and retry." },
      { status: 429 }
    );
  }
  if (message.includes("503") || message.toLowerCase().includes("unavailable") || message.toLowerCase().includes("high demand")) {
    return NextResponse.json(
      { data: null, error: "Gemini AI model is temporarily busy (503). Please click Retry." },
      { status: 503 }
    );
  }
  if (message.includes("API key") || message.includes("403") || message.includes("401")) {
    return NextResponse.json(
      { data: null, error: "Gemini API key was rejected by Google AI. Verify keys in .env.local." },
      { status: 502 }
    );
  }
  if (message.startsWith("DISCOVERY_VALIDATION_FAILED") || message.startsWith("GEMINI_")) {
    return NextResponse.json(
      {
        data: null,
        error: "Gemini returned an incomplete or duplicate response after retry. Please click Retry.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { data: null, error: "Unable to reach Gemini API right now. Please try again." },
    { status: 502 }
  );
}
