import { SelectionMenu } from "@/components/reader/SelectionMenu";
import type { BlueStory } from "@/lib/books";

/** Under Blue Skies wrapper around the shared selection menu. */
export function BlueSelectionMenu({
  text,
  x,
  y,
  story,
  pageNumber,
  onClose,
}: {
  text: string;
  x: number;
  y: number;
  story: BlueStory;
  pageNumber: number;
  onClose: () => void;
}) {
  return (
    <SelectionMenu
      text={text}
      x={x}
      y={y}
      story={{ id: story.id, title: story.title, pageCount: story.pages.length }}
      brand={{
        bookId: "blue-skies",
        name: "Under Blue Skies",
        sub: "A Collection of Love Stories",
        fileLabel: `Piece ${String(story.id).padStart(2, "0")} · Under Blue Skies`,
        kindLabel: story.kicker,
        slug: "blue-skies",
        theme: "blue",
      }}
      pageNumber={pageNumber}
      onClose={onClose}
    />
  );
}
