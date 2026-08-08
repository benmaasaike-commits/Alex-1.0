import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { getStory, getPage, getNeighborPages, storyIndex, typeLabel } from "@/lib/spook";
import { DocumentRenderer } from "@/components/reader/DocumentRenderer";
import { SelectionMenu } from "@/components/reader/SelectionMenu";
import { ReaderShell } from "@/components/reader/ReaderShell";
import { ChapterShareBlurb } from "@/components/reader/ChapterShareBlurb";
import { PageTransitionOverlay } from "@/components/reader/PageTransitionOverlay";
import { PixelAvatar } from "@/components/doodles/PixelAvatar";
import { useTrackProgress } from "@/lib/progress";

export const Route = createFileRoute("/story/$storyId/page/$pageNumber")({
  loader: ({ params }) => {
    const storyId = parseInt(params.storyId, 10);
    const pageNumber = parseInt(params.pageNumber, 10);
    const story = getStory(storyId);
    if (!story) throw notFound();
    if (pageNumber < 1 || pageNumber > story.pageCount) throw notFound();
    return { story, pageNumber };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Unavailable" }, { name: "robots", content: "noindex" }] };
    }
    const { story, pageNumber } = loaderData;
    const title = `${String(story.id).padStart(2, "0")}. ${story.title} — SPOOK`;
    const desc = `${typeLabel(story.type)} · Page ${pageNumber} of ${story.pageCount}. From the SPOOK archive.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: ReaderPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center bg-background font-mono">
      <div className="text-center">
        <div className="font-typewriter text-4xl text-stamp">404</div>
        <div className="text-xs uppercase tracking-widest mt-2">Page missing from file</div>
        <Link to="/" className="mt-6 inline-block text-xs uppercase tracking-widest underline">
          Return to Archive
        </Link>
      </div>
    </div>
  ),
});

function ReaderPage() {
  const { story, pageNumber } = Route.useLoaderData();
  const page = getPage(story.id, pageNumber);
  const { prev, next } = getNeighborPages(story.id, pageNumber);
  const navigate = useNavigate();
  const [flash, setFlash] = useState(false);
  const [selection, setSelection] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Flash between pages
  useTrackProgress("spook", story.id, pageNumber);
  useEffect(() => {
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 400);
    return () => clearTimeout(t);
  }, [story.id, pageNumber]);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" && next) {
        navigate({
          to: "/story/$storyId/page/$pageNumber",
          params: { storyId: String(next.storyId), pageNumber: String(next.pageNumber) },
        });
      } else if (e.key === "ArrowLeft" && prev) {
        navigate({
          to: "/story/$storyId/page/$pageNumber",
          params: { storyId: String(prev.storyId), pageNumber: String(prev.pageNumber) },
        });
      } else if (e.key === "Escape") {
        navigate({ to: "/" });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prev, next, navigate]);

  // Text selection handling
  useEffect(() => {
    const onSelect = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        setSelection(null);
        return;
      }
      const text = sel.toString().trim();
      if (text.length < 6 || text.length > 500) {
        setSelection(null);
        return;
      }
      // must be inside the content area
      if (!sel.anchorNode || !contentRef.current?.contains(sel.anchorNode)) return;
      const range = sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      if (!range) return;
      const rect = range.getBoundingClientRect();
      setSelection({
        text,
        x: rect.left + rect.width / 2,
        y: rect.top - 10 + window.scrollY,
      });
    };
    document.addEventListener("selectionchange", onSelect);
    document.addEventListener("mouseup", onSelect);
    return () => {
      document.removeEventListener("selectionchange", onSelect);
      document.removeEventListener("mouseup", onSelect);
    };
  }, [story.id, pageNumber]);

  return (
    <ReaderShell
      currentStoryId={story.id}
      currentPage={pageNumber}
      totalPages={story.pageCount}
      story={story}
      prev={prev}
      next={next}
    >
      <div className="relative">
        <PageTransitionOverlay triggerKey={`${story.id}-${pageNumber}`} book="spook" />
        {flash && (
          <div className="fixed inset-0 z-30 pointer-events-none bg-white/20 animate-flash" />
        )}
        <div ref={contentRef} className="animate-document-slide">
          <DocumentRenderer story={story} page={page!} pageNumber={pageNumber} />
        </div>
        {(pageNumber === story.pageCount || !next || next.storyId !== story.id) && (
          <ChapterShareBlurb book="spook" storyTitle={story.title} />
        )}
        <PixelAvatar book="spook" />
        {selection && (
          <SelectionMenu
            text={selection.text}
            x={selection.x}
            y={selection.y}
            story={{ id: story.id, title: story.title, pageCount: story.pageCount }}
            brand={{
              bookId: "spook",
              name: "SPOOK",
              sub: "Anthology",
              fileLabel: `Bureau · File ${String(story.id).padStart(2, "0")}/54`,
              kindLabel: typeLabel(story.type),
              slug: "spook",
              theme: "archive",
            }}
            pageNumber={pageNumber}

            onClose={() => {
              setSelection(null);
              window.getSelection()?.removeAllRanges();
            }}
          />
        )}
      </div>
    </ReaderShell>
  );
}

// re-export for TS convenience
export { storyIndex };
