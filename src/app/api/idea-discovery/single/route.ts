import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getGeminiConfigStatus } from "@/lib/gemini/server";
import {
  SINGLE_IDEA_RESPONSE_SCHEMA,
  generateValidatedSingleIdea,
} from "@/lib/idea-discovery/gemini";
import {
  mapDiscoveryGeminiError,
  runStructuredDiscoveryGemini,
} from "@/lib/idea-discovery/gemini-route";
import { checkDiscoveryRateLimit } from "@/lib/idea-discovery/rate-limit";
import {
  DiscoveryIdeaSchema,
  type IdeaExclusionItem,
  validateDiscoveryBrief,
} from "@/lib/idea-discovery/schema";
import {
  loadRecentIdeaExclusions,
  persistSingleIdeaChange,
} from "@/lib/idea-discovery/server";
import { resolveEffectiveDomain } from "@/lib/idea-discovery/types";

const SingleIdeaRequestSchema = z.object({
  mode: z.enum(["more_like_this", "replace"]),
  requestId: z.string().trim().nullable().optional(),
  brief: z.unknown(),
  targetIdea: DiscoveryIdeaSchema,
  currentIdeas: z.array(DiscoveryIdeaSchema).max(12).optional().default([]),
});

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

  if (!getGeminiConfigStatus().isConfigured) {
    return NextResponse.json(
      { data: null, error: "Gemini API key is not configured on the server." },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsedReq = SingleIdeaRequestSchema.safeParse(rawBody);
  if (!parsedReq.success) {
    return NextResponse.json(
      { data: null, error: parsedReq.error.issues[0]?.message ?? "Invalid request parameters." },
      { status: 400 }
    );
  }

  const briefValidation = validateDiscoveryBrief(parsedReq.data.brief);
  if (briefValidation.error !== null) {
    return NextResponse.json({ data: null, error: briefValidation.error }, { status: 400 });
  }

  try {
    const recentExclusions = await loadRecentIdeaExclusions(user.id, 10).catch(() => []);
    const mergedExclusions: IdeaExclusionItem[] = [];
    const seenTitles = new Set<string>();

    for (const item of [
      ...parsedReq.data.currentIdeas.map((i) => ({ title: i.title, concept: i.concept })),
      ...recentExclusions,
    ]) {
      const key = item.title.toLowerCase();
      if (seenTitles.has(key)) continue;
      seenTitles.add(key);
      mergedExclusions.push(item);
    }

    const generated = await generateValidatedSingleIdea({
      mode: parsedReq.data.mode,
      brief: briefValidation.data,
      targetIdea: parsedReq.data.targetIdea,
      exclusions: mergedExclusions,
      runModel: (prompt) => runStructuredDiscoveryGemini(prompt, SINGLE_IDEA_RESPONSE_SCHEMA),
    });

    const effectiveDomain = resolveEffectiveDomain(briefValidation.data);
    const enrichedIdea = { ...generated, domain: effectiveDomain };

    const persisted = await persistSingleIdeaChange({
      userId: user.id,
      requestId: parsedReq.data.requestId ?? null,
      mode: parsedReq.data.mode,
      previousTitle: parsedReq.data.targetIdea.title,
      newIdea: enrichedIdea,
    }).catch((err: unknown) => ({
      generatedIdeaId: undefined,
      warning: err instanceof Error ? err.message : "Could not persist single idea update.",
    }));

    return NextResponse.json(
      {
        data: {
          idea: { ...enrichedIdea, generatedIdeaId: persisted.generatedIdeaId },
          rateLimit: rate.meta,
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
