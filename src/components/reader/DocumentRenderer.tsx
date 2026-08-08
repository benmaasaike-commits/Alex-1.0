import type { Story, StoryPage } from "@/lib/spook";
import { DocumentA } from "./DocumentA";
import { DocumentB } from "./DocumentB";
import { DocumentC } from "./DocumentC";

interface Props {
  story: Story;
  page: StoryPage;
  pageNumber: number;
}

export function DocumentRenderer({ story, page, pageNumber }: Props) {
  const isTitlePage = pageNumber === 1;
  const text = (page.text || "").trim();

  if (!text) {
    return (
      <div className="border-2 border-dashed border-foreground/30 bg-paper/70 p-10 text-center">
        <div className="font-typewriter text-3xl text-stamp/80">[ MISSING ]</div>
        <div className="mt-3 text-[10px] uppercase tracking-widest text-muted-foreground">
          This page exists only as recovered imagery.
        </div>
        <div className="mt-6 font-typewriter text-lg text-foreground">{story.title}</div>
        <div className="mt-1 text-xs text-muted-foreground">
          File {String(story.id).padStart(2, "0")}/54 · Page {pageNumber}/{story.pageCount}
        </div>
      </div>
    );
  }

  const Comp = story.type === "A" ? DocumentA : story.type === "B" ? DocumentB : DocumentC;

  return <Comp story={story} page={page} pageNumber={pageNumber} isTitlePage={isTitlePage} />;
}
