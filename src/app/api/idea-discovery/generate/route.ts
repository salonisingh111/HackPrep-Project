import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getGeminiConfigStatus } from "@/lib/gemini/server";
import {
  DISCOVERY_RESPONSE_SCHEMA,
  generateValidatedDiscoveryIdeas,
} from "@/lib/idea-discovery/gemini";
import {
  mapDiscoveryGeminiError,
  runStructuredDiscoveryGemini,
} from "@/lib/idea-discovery/gemini-route";
import { checkDiscoveryRateLimit } from "@/lib/idea-discovery/rate-limit";
import { validateDiscoveryBrief } from "@/lib/idea-discovery/schema";
import {
  loadRecentIdeaExclusions,
  loadValidatorLinksByIdeaTitle,
  persistDiscoveryGeneration,
} from "@/lib/idea-discovery/server";
import { resolveEffectiveDomain } from "@/lib/idea-discovery/types";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const rate = checkDiscoveryRateLimit(user.id);
  if (!rate.isAllowed) {
    return NextResponse.json(
      {
        data: { rateLimit: rate.meta },
        error: `Generation rate limit reached (${rate.meta.limit} per ${rate.meta.windowSec}s). Please wait ${rate.retryAfterSec}s before retrying.`,
      },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const geminiStatus = getGeminiConfigStatus();
  if (!geminiStatus.isConfigured) {
    return NextResponse.json(
      {
        data: null,
        error: "GEMINI_API_KEY is missing in the server environment (.env.local). Configure it and restart.",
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
    const [exclusions, validatorLinks] = await Promise.all([
      loadRecentIdeaExclusions(user.id, 15).catch(() => []),
      loadValidatorLinksByIdeaTitle(user.id).catch(() => ({})),
    ]);

    const { ideas } = await generateValidatedDiscoveryIdeas(
      validation.data,
      (prompt) => runStructuredDiscoveryGemini(prompt, DISCOVERY_RESPONSE_SCHEMA),
      exclusions
    );

    const effectiveDomain = resolveEffectiveDomain(validation.data);
    const enrichedIdeas = ideas.map((idea) => ({ ...idea, domain: effectiveDomain }));
    const persisted = await persistDiscoveryGeneration(user, validation.data, enrichedIdeas).catch(
      (err: unknown) => ({
        requestId: null,
        ideas: enrichedIdeas,
        warning: err instanceof Error ? err.message : "Failed to save generation history.",
      })
    );

    return NextResponse.json(
      {
        data: {
          requestId: persisted.requestId,
          brief: validation.data,
          ideas: persisted.ideas,
          rateLimit: rate.meta,
          validatorLinks,
          persistenceWarning: persisted.warning,
        },
        error: null,
      },
      { status: 200 }
    );
  } catch (err) {
    return mapDiscoveryGeminiError(err);
  }
}
