import { useState } from "react";
import { Sparkles, X, Share2, Heart, BookOpen, ExternalLink, ShoppingCart } from "lucide-react";
import type { BookId } from "@/lib/books";
import { getLuluStore, getSelarStore } from "@/lib/preorder";

interface Props {
  book: BookId;
  storyTitle: string;
}

export function ChapterShareBlurb({ book, storyTitle }: Props) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const isBlue = book === "blue-skies";

  return (
    <div
      className={`my-8 p-4 sm:p-5 rounded-2xl border transition-all duration-500 animate-document-slide relative overflow-hidden shadow-lg ${
        isBlue
          ? "border-primary/30 bg-card/90 sky-wash text-foreground"
          : "border-stamp/40 bg-paper paper-texture text-ink"
      }`}
    >
      {/* Background cute accent glow */}
      <div
        className={`absolute -right-10 -bottom-10 w-32 h-32 rounded-full pointer-events-none opacity-20 blur-xl ${
          isBlue ? "bg-primary" : "bg-stamp"
        }`}
      />

      <div className="flex items-start gap-3.5 relative z-10">
        {/* Animated mascot icon */}
        <div
          className={`flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center shadow-md animate-bounce ${
            isBlue ? "bg-primary text-primary-foreground" : "bg-stamp text-paper"
          }`}
          style={{ animationDuration: "3s" }}
        >
          {isBlue ? (
            <Heart className="h-5 w-5 animate-pulse" />
          ) : (
            <Sparkles className="h-5 w-5 animate-pulse" />
          )}
        </div>

        <div className="flex-1 min-w-0 pr-6">
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-mono uppercase tracking-[0.25em] font-bold px-2 py-0.5 rounded-full ${
                isBlue ? "bg-primary/15 text-primary" : "bg-stamp/15 text-stamp"
              }`}
            >
              Chapter Finished ✨
            </span>
          </div>

          <h4 className="mt-1.5 font-book font-bold text-sm sm:text-base leading-snug">
            End of &ldquo;{storyTitle}&rdquo;
          </h4>

          <p className="mt-1 font-body text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Loved a line in this chapter? Highlight any phrase or quote to turn it into a custom
            card! You can also pre-order official copies on Lulu and Selar.
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2 font-mono">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold w-full sm:w-auto">
              Pre-order Copies:
            </span>
            <a
              href={getLuluStore(book)?.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
                isBlue
                  ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                  : "border-stamp/40 bg-stamp/10 text-stamp hover:bg-stamp/20"
              }`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Lulu Pre-order
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
            <a
              href={getSelarStore(book)?.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-sm ${
                isBlue
                  ? "border-primary/40 bg-card text-foreground hover:bg-primary/10"
                  : "border-stamp/40 bg-card text-ink hover:bg-paper"
              }`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Selar Pre-order
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
          </div>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="absolute right-2 top-2 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-black/5 transition-colors"
          title="Dismiss blurb"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
