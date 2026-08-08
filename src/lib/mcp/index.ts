import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listStoriesTool from "./tools/list-stories";
import listHighlightsTool from "./tools/list-highlights";
import getReadingProgressTool from "./tools/get-reading-progress";

// The OAuth issuer MUST be the direct Supabase host (project ref survives publish;
// SUPABASE_URL is rewritten to the .lovable.cloud proxy which mcp-js rejects).
const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "spook-archive-mcp",
  title: "SPOOK Archive",
  version: "0.1.0",
  instructions:
    "Tools for the SPOOK anthology reader. `list_stories` returns all 54 case files (public). `list_highlights` and `get_reading_progress` return the signed-in reader's saved passages and furthest pages.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listStoriesTool, listHighlightsTool, getReadingProgressTool],
});
