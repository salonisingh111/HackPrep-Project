export interface IdeaGeneratorInput {
  interests: string[];
  skills: string[];
  preferredTech: string[];
  duration: string;
  teamSize: string;
  difficulty: string;
  themeOrGoal: string;
  ideaCount: 1 | 3 | 5 | 8;
  existingTitles?: string[];
}

export interface GeneratedIdea {
  title: string;
  tagline: string;
  problemStatement: string;
  proposedSolution: string;
  description: string;
  targetUsers: string;
  whyUseful: string;
  features: string[];
  techStack: string[];
  requiredSkills: string[];
  difficulty: string;
  estimatedScope: string;
  mvp: string;
  technicalChallenges: string[];
  futureImprovements: string[];
}

export interface SavedIdeaRecord extends GeneratedIdea {
  id: string;
  userId: string;
  requirements: Partial<IdeaGeneratorInput>;
  createdAt: string;
  updatedAt: string;
}

const VALID_COUNTS = new Set<number>([1, 3, 5, 8]);

function sanitizeStringArray(raw: unknown, maxItems = 15, maxLen = 120): string[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (trimmed.length > 0 && !cleaned.includes(trimmed)) {
      cleaned.push(trimmed);
    }
    if (cleaned.length >= maxItems) break;
  }
  return cleaned;
}

function asNonEmptyString(raw: unknown, fallback = ""): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function validateIdeaInput(
  raw: unknown
): { data: IdeaGeneratorInput; error: null } | { data: null; error: string } {
  if (!raw || typeof raw !== "object") {
    return { data: null, error: "Request body must be a JSON object." };
  }

  const record = raw as Record<string, unknown>;
  const interests = sanitizeStringArray(record.interests, 12, 60);
  const skills = sanitizeStringArray(record.skills, 12, 60);
  const preferredTech = sanitizeStringArray(record.preferredTech, 12, 60);
  const duration = asNonEmptyString(record.duration);
  const teamSize = asNonEmptyString(record.teamSize);
  const difficulty = asNonEmptyString(record.difficulty);
  const themeOrGoal = typeof record.themeOrGoal === "string" ? record.themeOrGoal.trim().slice(0, 1200) : "";
  const rawCount = typeof record.ideaCount === "number" ? record.ideaCount : 5;
  const ideaCount = (VALID_COUNTS.has(rawCount) ? rawCount : 5) as 1 | 3 | 5 | 8;
  const existingTitles = sanitizeStringArray(record.existingTitles, 20, 120);

  if (interests.length === 0) {
    return { data: null, error: "Please select or add at least one interest or problem space." };
  }
  if (skills.length === 0) {
    return { data: null, error: "Please select or add at least one current skill." };
  }
  if (!duration) {
    return { data: null, error: "Please select a hackathon duration." };
  }
  if (!teamSize) {
    return { data: null, error: "Please select a team size." };
  }
  if (!difficulty) {
    return { data: null, error: "Please select a difficulty level." };
  }

  return {
    data: {
      interests,
      skills,
      preferredTech,
      duration,
      teamSize,
      difficulty,
      themeOrGoal,
      ideaCount,
      existingTitles,
    },
    error: null,
  };
}

export function validateGeneratedIdeasPayload(raw: unknown): GeneratedIdea[] {
  if (!raw || typeof raw !== "object") {
    throw new Error("AI response was not a valid JSON object.");
  }

  const container = raw as Record<string, unknown>;
  const rawList = Array.isArray(container.ideas) ? container.ideas : [];
  if (rawList.length === 0) {
    throw new Error("AI response contained zero project ideas.");
  }

  const parsed: GeneratedIdea[] = [];
  for (const entry of rawList) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;

    const title = asNonEmptyString(item.title);
    const tagline = asNonEmptyString(item.tagline);
    const problemStatement = asNonEmptyString(item.problemStatement);
    const proposedSolution = asNonEmptyString(item.proposedSolution);
    const description = asNonEmptyString(item.description);
    const targetUsers = asNonEmptyString(item.targetUsers);
    const whyUseful = asNonEmptyString(item.whyUseful);
    const difficulty = asNonEmptyString(item.difficulty, "Intermediate");
    const estimatedScope = asNonEmptyString(item.estimatedScope);
    const mvp = asNonEmptyString(item.mvp);

    if (!title || !tagline || !problemStatement || !proposedSolution || !mvp) {
      continue;
    }

    parsed.push({
      title,
      tagline,
      problemStatement,
      proposedSolution,
      description: description || `${problemStatement} ${proposedSolution}`,
      targetUsers: targetUsers || "Hackathon participants and target end users",
      whyUseful: whyUseful || proposedSolution,
      features: sanitizeStringArray(item.features, 8, 160),
      techStack: sanitizeStringArray(item.techStack, 8, 50),
      requiredSkills: sanitizeStringArray(item.requiredSkills, 8, 60),
      difficulty,
      estimatedScope: estimatedScope || "Scoped for the selected hackathon duration",
      mvp,
      technicalChallenges: sanitizeStringArray(item.technicalChallenges, 6, 180),
      futureImprovements: sanitizeStringArray(item.futureImprovements, 6, 180),
    });
  }

  if (parsed.length === 0) {
    throw new Error("AI response ideas were missing required fields.");
  }

  return parsed;
}
