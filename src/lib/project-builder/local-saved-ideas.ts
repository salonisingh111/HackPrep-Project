import type {
  GeneratedIdea,
  IdeaGeneratorInput,
  SavedIdeaRecord,
} from "./idea-types";

const LOCAL_SAVED_IDEAS_KEY = "hackprep_local_saved_ideas_v1";

export function readLocalSavedIdeas(): SavedIdeaRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_SAVED_IDEAS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedIdeaRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalSavedIdeas(ideas: SavedIdeaRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_SAVED_IDEAS_KEY, JSON.stringify(ideas));
  } catch {
    // Ignore storage quota errors.
  }
}

export function saveLocalIdea(
  idea: GeneratedIdea,
  requirements: Partial<IdeaGeneratorInput>
): SavedIdeaRecord {
  const now = new Date().toISOString();
  const newRecord: SavedIdeaRecord = {
    ...idea,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId: "local",
    requirements,
    createdAt: now,
    updatedAt: now,
  };
  const updated = [newRecord, ...readLocalSavedIdeas()];
  writeLocalSavedIdeas(updated);
  return newRecord;
}

export function updateLocalIdea(updates: {
  id: string;
  title: string;
  tagline: string;
  problemStatement: string;
  proposedSolution: string;
  mvp: string;
}): SavedIdeaRecord | null {
  const list = readLocalSavedIdeas();
  let updatedRecord: SavedIdeaRecord | null = null;
  const next = list.map((item) => {
    if (item.id !== updates.id) return item;
    updatedRecord = {
      ...item,
      title: updates.title,
      tagline: updates.tagline,
      problemStatement: updates.problemStatement,
      proposedSolution: updates.proposedSolution,
      mvp: updates.mvp,
      updatedAt: new Date().toISOString(),
    };
    return updatedRecord;
  });
  writeLocalSavedIdeas(next);
  return updatedRecord;
}

export function deleteLocalIdea(id: string): void {
  const next = readLocalSavedIdeas().filter((item) => item.id !== id);
  writeLocalSavedIdeas(next);
}
