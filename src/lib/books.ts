import blueIndex from "@/content/blue-skies-index.json";
import blueFull from "@/content/blue-skies.json";
import { storyIndex as spookIndex } from "@/lib/spook";

export type BookId = "spook" | "blue-skies";

export interface BookMeta {
  id: BookId;
  title: string;
  subtitle: string;
  author: string;
  blurb: string;
  pieces: number;
  pages: number;
  /** route to the book's cover page */
  path: "/spook" | "/blue-skies";
  theme: "archive" | "blue-skies";
}

export interface BlueEntry {
  id: number;
  kind: "story" | "poem";
  kicker: string;
  title: string;
  subtitle: string;
  pageCount: number;
  words: number;
}

export interface BluePage {
  i: number;
  text: string;
}

export interface BlueStory extends Omit<BlueEntry, "words"> {
  pages: BluePage[];
}

const blueData = blueFull as {
  title: string;
  subtitle: string;
  author: string;
  frontMatter: string[];
  stories: BlueStory[];
};

export const blueSkies = {
  ...blueData,
  index: blueIndex as BlueEntry[],
};

export const blueStories = blueData.stories;
export const blueFrontMatter = blueData.frontMatter;

export function getBlueStory(id: number): BlueStory | undefined {
  return blueStories.find((s) => s.id === id);
}

export function getBluePage(storyId: number, pageNumber: number): BluePage | undefined {
  return getBlueStory(storyId)?.pages.find((p) => p.i === pageNumber);
}

/** Reading order across the whole collection (stories then poems). */
export function blueNeighbors(storyId: number, pageNumber: number) {
  const order = blueStories.map((s) => s.id);
  const at = order.indexOf(storyId);
  const story = blueStories[at];
  if (!story) return { prev: null, next: null };
  const prev =
    pageNumber > 1
      ? { storyId, pageNumber: pageNumber - 1 }
      : at > 0
        ? { storyId: order[at - 1]!, pageNumber: blueStories[at - 1]!.pages.length }
        : null;
  const next =
    pageNumber < story.pages.length
      ? { storyId, pageNumber: pageNumber + 1 }
      : at < order.length - 1
        ? { storyId: order[at + 1]!, pageNumber: 1 }
        : null;
  return { prev, next };
}

const bluePages = blueStories.reduce((n, s) => n + s.pages.length, 0);

export const BOOKS: BookMeta[] = [
  {
    id: "blue-skies",
    title: "Under Blue Skies",
    subtitle: "A Collection of Love Stories",
    author: blueData.author,
    blurb:
      "Forty-seven pieces and eleven poems about loving anyway — letters, legends, eulogies, and one very good dog.",
    pieces: blueSkies.index.length,
    pages: bluePages,
    path: "/blue-skies",
    theme: "blue-skies",
  },
  {
    id: "spook",
    title: "SPOOK",
    subtitle: "Fifty-Four Documents of the Unexplained",
    author: "The Bureau",
    blurb:
      "A horror anthology filed as a recovered case archive: dispatches, ledgers, transcripts, and cursed paperwork.",
    pieces: spookIndex.length,
    pages: spookIndex.reduce((n, s) => n + s.pageCount, 0),
    path: "/spook",
    theme: "archive",
  },
];

export function bookById(id: string): BookMeta | undefined {
  return BOOKS.find((b) => b.id === id);
}

export function blueTitleOf(storyId: number): string {
  return getBlueStory(storyId)?.title ?? `Piece ${storyId}`;
}
