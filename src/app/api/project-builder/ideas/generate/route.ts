import { NextResponse, type NextRequest } from "next/server";
import {
  GeminiAllKeysRateLimitedError,
  GeminiTransientUnavailableError,
  getGeminiConfigStatus,
} from "@/lib/gemini/server";
import { generateHackathonIdeas } from "@/lib/gemini/ideas";
import { validateIdeaInput } from "@/lib/project-builder/idea-types";

export async function POST(request: NextRequest) {
  const geminiStatus = getGeminiConfigStatus();
  if (!geminiStatus.isConfigured) {
    return NextResponse.json(
      {
        data: null,
        error:
          "GEMINI_API_KEY is missing in your server environment (.env.local). Add GEMINI_API_KEY and restart the server to generate AI project ideas.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { data: null, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validation = validateIdeaInput(body);
  if (validation.error !== null || !validation.data) {
    return NextResponse.json({ data: null, error: validation.error }, { status: 400 });
  }

  try {
    const ideas = await generateHackathonIdeas(validation.data);
    return NextResponse.json({ data: { ideas }, error: null }, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiTransientUnavailableError) {
      return NextResponse.json(
        { data: null, error: "Gemini AI servers are temporarily experiencing high demand. Please click Generate Again." },
        { status: 503 }
      );
    }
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
    const message = err instanceof Error ? err.message : "";

    if (message === "GEMINI_TIMEOUT") {
      return NextResponse.json(
        {
          data: null,
          error: "Gemini API timed out while generating ideas. Please try again.",
        },
        { status: 504 }
      );
    }

    if (
      message.includes("429") ||
      message.toLowerCase().includes("rate") ||
      message.toLowerCase().includes("quota")
    ) {
      return NextResponse.json(
        {
          data: null,
          error: "Gemini API rate limit reached. Please wait a moment and try again.",
        },
        { status: 429 }
      );
    }

    if (message.startsWith("GEMINI_") || message.includes("AI response")) {
      return NextResponse.json(
        {
          data: null,
          error: "Received an incomplete response from Gemini AI. Please click Generate Again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        data: null,
        error:
          "Unable to reach Gemini AI right now. Check your network and GEMINI_API_KEY configuration.",
      },
      { status: 502 }
    );
  }
}
