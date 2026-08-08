import { useEffect, useState } from "react";
import { Bookmark, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Props {
  bookId: "spook" | "blue-skies";
  storyId: number;
  pageNumber: number;
  theme?: "archive" | "blue";
}

interface SavedBookmark {
  bookId: string;
  storyId: number;
  pageNumber: number;
  scrollY: number;
  timestamp: number;
}

export function BookmarkButton({ bookId, storyId, pageNumber, theme = "archive" }: Props) {
  const [bookmarked, setBookmarked] = useState(false);
  const [resumeY, setResumeY] = useState<number | null>(null);

  const storageKey = `reader:bookmark:${bookId}:${storyId}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedBookmark;
        if (parsed.pageNumber === pageNumber) {
          setBookmarked(true);
          if (parsed.scrollY > 40) {
            setResumeY(parsed.scrollY);
          }
        } else {
          setBookmarked(false);
          setResumeY(null);
        }
      } else {
        setBookmarked(false);
        setResumeY(null);
      }
    } catch {
      setBookmarked(false);
      setResumeY(null);
    }
  }, [storageKey, pageNumber]);

  const toggleBookmark = () => {
    try {
      if (bookmarked) {
        localStorage.removeItem(storageKey);
        setBookmarked(false);
        setResumeY(null);
        toast.info("Bookmark cleared for this chapter");
      } else {
        const scrollY = Math.round(window.scrollY);
        const data: SavedBookmark = {
          bookId,
          storyId,
          pageNumber,
          scrollY,
          timestamp: Date.now(),
        };
        localStorage.setItem(storageKey, JSON.stringify(data));
        setBookmarked(true);
        const msg = `Bookmark saved for Page ${pageNumber}${scrollY > 0 ? ` (${scrollY}px scroll)` : ""}`;
        toast.success(msg, {
          icon: "🔖",
        });
      }
    } catch {
      toast.error("Could not save bookmark");
    }
  };

  const jumpToScroll = () => {
    if (resumeY !== null) {
      window.scrollTo({ top: resumeY, behavior: "smooth" });
      toast.success("Resumed reading from saved bookmark!", { icon: "✨" });
    }
  };

  const isBlue = theme === "blue";
  const buttonTitle = bookmarked
    ? "Bookmark saved (Click to clear)"
    : "Save bookmark position for this chapter";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggleBookmark}
        title={buttonTitle}
        className={
          isBlue
            ? `inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-body text-xs transition-all ${
                bookmarked
                  ? "bg-primary text-primary-foreground font-bold shadow-xs"
                  : "text-muted-foreground hover:bg-primary/10 hover:text-foreground"
              }`
            : `inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[10px] uppercase tracking-widest transition-all ${
                bookmarked
                  ? "bg-stamp text-paper font-bold border border-stamp"
                  : "text-muted-foreground hover:text-stamp"
              }`
        }
      >
        <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-current" : ""}`} />
        <span>{bookmarked ? "Bookmarked" : "Bookmark"}</span>
      </button>

      {resumeY !== null && (
        <button
          type="button"
          onClick={jumpToScroll}
          className={
            isBlue
              ? "inline-flex items-center gap-1 text-[11px] font-body text-primary underline hover:opacity-80 animate-pulse"
              : "inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-stamp underline hover:opacity-80 animate-pulse"
          }
        >
          <Sparkles className="h-3 w-3" /> Resume Position
        </button>
      )}
    </div>
  );
}
