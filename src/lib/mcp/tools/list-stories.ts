import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import spookIndex from "@/content/spook-index.json";

type IndexEntry = {
  id: number;
  title: string;
  type?: string;
  pageCount?: number;
  startPage?: number;
};

export default defineTool({
  name: "list_stories",
  title: "List stories",
  description:
    "Return the SPOOK anthology's 54 case files with id, title, document type, and page count.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const stories = (spookIndex as IndexEntry[]).map((s) => ({
      id: s.id,
      title: s.title,
      type: s.type ?? null,
      pageCount: s.pageCount ?? null,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(stories) }],
      structuredContent: { stories },
    };
  },
});
