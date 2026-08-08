import { createServerFn } from "@tanstack/react-start";
import { renderCanvasSvgOnServer } from "@/lib/canvas-render.server";

interface Input {
  quote: string;
  storyTitle: string;
  storyId: number;
  pageNumber: number;
  pageCount: number;
  typeLabel: string;
  bookName: string;
  bookAuthor: string;
  storeNames: string;
  preorderUrl: string;
  anchor?: {
    title: string;
    kind: string;
    thumbnail: string | null;
  } | null;
}

export const renderCanvasSvg = createServerFn({ method: "POST" })
  .inputValidator((d: Input) => d)
  .handler(({ data }) => renderCanvasSvgOnServer(data));
