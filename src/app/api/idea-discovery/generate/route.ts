import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  GEMINI_MODEL,
  GeminiAllKeysRateLimitedError,
  getGeminiConfigStatus,
  runWithGeminiRotation,
  withGeminiTimeout,
} from "@/lib/gemini/server";
import {
  DISCOVERY_RESPONSE_SCHEMA,
  generateValidatedDiscoveryIdeas,
} from "@/lib/idea-discovery/gemini";
import { checkDiscoveryRateLimit } from "@/lib/idea-discovery/rate-limit";
import { validateDiscoveryBrief } from "@/lib/idea-discovery/schema";
import { persistDiscoveryGeneration } from "@/lib/idea-discovery/server";

const REQUEST_TIMEOUT_MS = 45_000;

async function callGeminiWithTimeout(prompt: string): Promise<string> {
  const deadlineMs = Date.now() + REQUEST_TIMEOUT_MS;
  const response = await runWithGeminiRotation(async (ai) => {
    const apiPromise = ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema: DISCOVERY_RESPONSE_SCHEMA,
      },
    });
    return withGeminiTimeout(apiPromise, deadlineMs);
  });

  if (!response.text) {
    throw new Error("GEMINI_EMPTY_RESPONSE");
  }
  return response.text;
}

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const rate = checkDiscoveryRateLimit(user.id);
  if (!rate.isAllowed) {
    return NextResponse.json(
      {
        data: null,
        error: `Too many generation requests. Please wait ${rate.retryAfterSec}s before trying again.`,
      },
      { status: 429 }
    );
  }

  const geminiStatus = getGeminiConfigStatus();
  if (!geminiStatus.isConfigured) {
    return NextResponse.json(
      {
        data: null,
        error:
          "GEMINI_API_KEY is missing in the server environment (.env.local). Configure GEMINI_API_KEY and restart the server.",
      },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const validation = validateDiscoveryBrief(rawBody);
  if (validation.error !== null) {
    return NextResponse.json({ data: null, error: validation.error }, { status: 400 });
  }

  try {
    const { ideas } = await generateValidatedDiscoveryIdeas(
      validation.data,
      callGeminiWithTimeout
    );

    const requestId = await persistDiscoveryGeneration(user, validation.data, ideas);

    return NextResponse.json(
      { data: { requestId, brief: validation.data, ideas }, error: null },
      { status: 200 }
    );
  } catch (err) {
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
}
