import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

interface HighlightDoc {
  id: string;
  quote: string;
  story_id: number;
  page_number: number;
  created_at?: string;
}

export default defineTool({
  name: "list_highlights",
  title: "List my highlights",
  description:
    "Return the signed-in reader's saved highlights (quote, story id, page number, created_at). Optionally filter by story_id.",
  inputSchema: {
    story_id: z
      .number()
      .int()
      .min(1)
      .max(54)
      .optional()
      .describe("Filter to a single story id (1-54)."),
    limit: z.number().int().min(1).max(200).default(100).describe("Max highlights to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ story_id, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    try {
      const colRef = collection(db, "highlights");
      const q = story_id ? query(colRef, where("story_id", "==", story_id)) : colRef;
      const snap = await getDocs(q);
      const items: HighlightDoc[] = [];
      snap.forEach((d) => {
        items.push({ id: d.id, ...(d.data() as Omit<HighlightDoc, "id">) });
      });
      items.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
      const result = items.slice(0, limit);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
        structuredContent: { highlights: result },
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return { content: [{ type: "text", text: msg }], isError: true };
    }
  },
});
