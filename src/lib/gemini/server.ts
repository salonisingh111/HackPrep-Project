import "server-only";
import { GoogleGenAI } from "@google/genai";

export interface GeminiConfigStatus {
  isConfigured: boolean;
}

export function getGeminiConfigStatus(): GeminiConfigStatus {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  return {
    isConfigured: apiKey.length > 0,
  };
}

/**
 * Creates a server-side Google Gen AI SDK client.
 * Throws explicitly when GEMINI_API_KEY is missing rather than exposing keys or returning fake AI output.
 */
export function createGeminiServerClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }

  return new GoogleGenAI({ apiKey });
}
