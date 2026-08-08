import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { getBlueStory, getBluePage, blueNeighbors } from "@/lib/books";
import { BlueShell } from "@/components/blueskies/BlueShell";
import { BluePageView } from "@/components/blueskies/BluePageView";
import { BlueSelectionMenu } from "@/components/blueskies/BlueSelectionMenu";
import { ChapterShareBlurb } from "@/components/reader/ChapterShareBlurb";
import { PageTransitionOverlay } from "@/components/reader/PageTransitionOverlay";
import { PixelAvatar } from "@/components/doodles/PixelAvatar";
import { useTrackProgress } from "@/lib/progress";

export const Route = createFileRoute("/blue-skies/story/$storyId/page/$pageNumber")({
  loader: ({ params }) => {
    const storyId = parseInt(params.storyId, 10);
    const pageNumber = parseInt(params.pageNumber, 10);
    const story = getBlueStory(storyId);
    if (!story) throw notFound();
    if (pageNumber < 1 || pageNumber > story.pages.length) throw notFound();
    return { story, pageNumber };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Unavailable" }, { name: "robots", content: "noindex" }] };
    }
    const { story, pageNumber } = loaderData;
    const title = `${story.title} — Under Blue Skies`;
    const desc =
      story.subtitle ||
      `${story.kicker.toLowerCase()} · page ${pageNumber} of ${story.pages.length} from Under Blue Skies.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: BlueReader,
  notFoundComponent: () => (
    <div className="theme-blue-skies flex min-h-screen items-center justify-center sky-wash">
      <div className="text-center">
        <div className="font-book text-3xl text-primary">Page not found</div>
        <Link to="/blue-skies" className="mt-6 inline-block font-body text-xs underline">
          Back to contents
        </Link>
      </div>
    </div>
  ),
});

function BlueReader() {
  const { story, pageNumber } = Route.useLoaderData();
  const page = getBluePage(story.id, pageNumber)!;
  const { prev, next } = blueNeighbors(story.id, pageNumber);
  const navigate = useNavigate();
  const contentRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);

  useTrackProgress("blue-skies", story.id, pageNumber);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [story.id, pageNumber]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" && next) {
        navigate({
          to: "/blue-skies/story/$storyId/page/$pageNumber",
          params: { storyId: String(next.storyId), pageNumber: String(next.pageNumber) },
        });
      } else if (e.key === "ArrowLeft" && prev) {
        navigate({
          to: "/blue-skies/story/$storyId/page/$pageNumber",
          params: { storyId: String(prev.storyId), pageNumber: String(prev.pageNumber) },
        });
      } else if (e.key === "Escape") {
        navigate({ to: "/blue-skies" });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prev, next, navigate]);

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
      if (!sel.anchorNode || !contentRef.current?.contains(sel.anchorNode)) return;
      const range = sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      if (!range) return;
      const rect = range.getBoundingClientRect();
      setSelection({ text, x: rect.left + rect.width / 2, y: rect.top - 8 + window.scrollY });
    };
    document.addEventListener("selectionchange", onSelect);
    document.addEventListener("mouseup", onSelect);
    return () => {
      document.removeEventListener("selectionchange", onSelect);
      document.removeEventListener("mouseup", onSelect);
    };
  }, [story.id, pageNumber]);

  return (
    <BlueShell story={story} currentPage={pageNumber} prev={prev} next={next}>
      <div className="relative" ref={contentRef}>
        <PageTransitionOverlay triggerKey={`${story.id}-${pageNumber}`} book="blue-skies" />
        <BluePageView story={story} page={page} pageNumber={pageNumber} />
        {(pageNumber === story.pages.length || !next || next.storyId !== story.id) && (
          <ChapterShareBlurb book="blue-skies" storyTitle={story.title} />
        )}
        <PixelAvatar book="blue-skies" />
        {selection && (
          <BlueSelectionMenu
            text={selection.text}
            x={selection.x}
            y={selection.y}
            story={story}
            pageNumber={pageNumber}
            onClose={() => {
              setSelection(null);
              window.getSelection()?.removeAllRanges();
            }}
          />
        )}
      </div>
    </BlueShell>
  );
}
