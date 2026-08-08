import { defineTool } from "@lovable.dev/mcp-js";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

interface ProgressItem {
  story_id: number;
  page_number: number;
  updated_at: string;
}

export default defineTool({
  name: "get_reading_progress",
  title: "Get reading progress",
  description:
    "Return the signed-in reader's furthest page reached per story across the SPOOK anthology.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    try {
      const snap = await getDocs(collection(db, "reading_progress"));
      const progress: ProgressItem[] = [];
      snap.forEach((d) => {
        const data = d.data() as ProgressItem;
        progress.push({
          story_id: data.story_id,
          page_number: data.page_number,
          updated_at: data.updated_at,
        });
      });
      return {
        content: [{ type: "text", text: JSON.stringify(progress) }],
        structuredContent: { progress },
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return { content: [{ type: "text", text: msg }], isError: true };
    }
  },
});
