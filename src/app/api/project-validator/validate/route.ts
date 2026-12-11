import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createGeminiServerClient, getGeminiConfigStatus } from "@/lib/gemini/server";
import {
  generateProjectValidationReport,
  VALIDATOR_RESPONSE_SCHEMA,
} from "@/lib/project-validator/gemini";
import { checkValidatorRateLimit } from "@/lib/project-validator/rate-limit";
import { validateProjectValidatorInput } from "@/lib/project-validator/schema";
import { persistValidationRun } from "@/lib/project-validator/server";

const GEMINI_MODEL = "gemini-2.5-flash";
const REQUEST_TIMEOUT_MS = 45_000;

async function callGeminiWithTimeout(prompt: string): Promise<string> {
  const ai = createGeminiServerClient();
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), REQUEST_TIMEOUT_MS);
  });

  const apiPromise = ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature: 0.4,
      responseMimeType: "application/json",
      responseSchema: VALIDATOR_RESPONSE_SCHEMA,
    },
  });

  const response = await Promise.race([apiPromise, timeoutPromise]);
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

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const validation = validateProjectValidatorInput(rawBody);
  if (validation.error !== null) {
    return NextResponse.json({ data: null, error: validation.error }, { status: 400 });
  }

  const rate = checkValidatorRateLimit(user.id);
  if (!rate.isAllowed) {
    return NextResponse.json(
      {
        data: null,
        error: `Too many validation requests. Please wait ${rate.retryAfterSec}s before trying again.`,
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

  try {
    const { report } = await generateProjectValidationReport(
      validation.data,
      callGeminiWithTimeout
    );

    const persisted = await persistValidationRun(user, validation.data, report);

    return NextResponse.json(
      {
        data: {
          recordId: persisted.record?.id ?? null,
          isPersisted: persisted.isPersisted,
          missingTables: persisted.missingTables,
          input: validation.data,
          report,
          createdAt: persisted.record?.createdAt ?? new Date().toISOString(),
        },
        error: null,
      },
      { status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message === "GEMINI_TIMEOUT") {
      return NextResponse.json(
        { data: null, error: "Gemini API timed out while validating your project. Please retry." },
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
    if (message.startsWith("VALIDATOR_OUTPUT_FAILED") || message.startsWith("GEMINI_")) {
      return NextResponse.json(
        {
          data: null,
          error: "Gemini returned an incomplete validation format after retry. Please click Retry.",
        },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { data: null, error: "Unable to validate project right now. Please try again." },
      { status: 502 }
    );
  }
}
