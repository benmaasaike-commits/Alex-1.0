import indexData from "@/content/spook-index.json";
import fullData from "@/content/spook.json";
import { STORY_FORMATS } from "@/content/story-formats";

export type DocumentType = "A" | "B" | "C";

export interface StoryIndexEntry {
  id: number;
  title: string;
  subtitle: string;
  type: DocumentType;
  pageCount: number;
}

export interface StoryPage {
  i: number;
  text: string;
}

export interface Story extends StoryIndexEntry {
  pages: StoryPage[];
}

function withFormat<T extends { id: number; type: DocumentType }>(s: T): T {
  const override = STORY_FORMATS[s.id]?.type;
  return override ? { ...s, type: override } : s;
}

const rawIndex = (indexData as StoryIndexEntry[]).map(withFormat);
const rawStories = (fullData as { stories: Story[] }).stories.map(withFormat);

export const storyIndex: StoryIndexEntry[] = rawIndex;

export function getStory(id: number): Story | undefined {
  return rawStories.find((s) => s.id === id);
}

export function getPage(storyId: number, pageNumber: number): StoryPage | undefined {
  return getStory(storyId)?.pages.find((p) => p.i === pageNumber);
}

export function getNeighborPages(storyId: number, pageNumber: number) {
  const story = getStory(storyId);
  if (!story) return { prev: null, next: null };
  const prev =
    pageNumber > 1
      ? { storyId, pageNumber: pageNumber - 1 }
      : storyId > 1
        ? { storyId: storyId - 1, pageNumber: getStory(storyId - 1)?.pageCount ?? 1 }
        : null;
  const next =
    pageNumber < story.pageCount
      ? { storyId, pageNumber: pageNumber + 1 }
      : storyId < 54
        ? { storyId: storyId + 1, pageNumber: 1 }
        : null;
  return { prev, next };
}

export function typeLabel(t: DocumentType) {
  return t === "A" ? "Archival File" : t === "B" ? "Field Transcript" : "Official Report";
}

/** Preferred human label for a story — uses the per-story format when set. */
export function formatLabel(storyId: number, fallbackType?: DocumentType): string {
  const f = STORY_FORMATS[storyId]?.format;
  if (f) return f;
  return fallbackType ? typeLabel(fallbackType) : "Archival record";
}
