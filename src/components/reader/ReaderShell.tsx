import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { storyIndex, formatLabel, type Story } from "@/lib/spook";
import { ChevronLeft, ChevronRight, Archive, X, FolderCheck, BookOpen, Home } from "lucide-react";
import { ReadingPrefsButton, useReadingPrefs } from "@/lib/reading-prefs";
import { AmbientSprites } from "@/components/doodles/AmbientSprites";
import { BookmarkButton } from "./BookmarkButton";

interface Props {
  currentStoryId: number;
  currentPage: number;
  totalPages: number;
  story: Story;
  prev: { storyId: number; pageNumber: number } | null;
  next: { storyId: number; pageNumber: number } | null;
  children: ReactNode;
}

export function ReaderShell({
  currentStoryId,
  currentPage,
  totalPages,
  story,
  prev,
  next,
  children,
}: Props) {
  const [indexOpen, setIndexOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { style, reduceMotion } = useReadingPrefs();

  // Determine viewport temperature based on story type
  const temperature = 
    story.type === "A" ? "temp-cold" : 
    story.type === "C" ? "temp-dread" : 
    "temp-neutral";

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data?.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, sess) => {
      setUser(sess?.user ?? null);
    });
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  return (
    <div
      style={style}
      className={`reader-surface min-h-screen bg-background paper-texture flex flex-col relative w-full max-w-full overflow-x-hidden ${
        reduceMotion ? " reader-reduced-motion" : ""
      }`}
    >
      <div className={`viewport-overlay ${temperature}`} />
      <AmbientSprites book="spook" />
      <div className="scanline fixed inset-0 pointer-events-none opacity-30 z-10" />

      {/* Top bar */}
      <header className="relative z-20 border-b border-foreground/15 bg-paper/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/"
              className="flex items-center gap-1 text-xs uppercase tracking-widest text-foreground/80 hover:text-stamp transition-colors"
              title="Exit Reader to Home Dashboard"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <span className="text-foreground/20">·</span>
            <button
              onClick={() => setIndexOpen(true)}
              className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-foreground/80 hover:text-stamp"
            >
              <Archive className="h-3.5 w-3.5" /> Index
            </button>
          </div>

          <div className="flex-1 text-center min-w-0 px-1">
            <div className="text-[9px] uppercase tracking-widest text-muted-foreground truncate">
              File {String(story.id).padStart(2, "0")}/54 · {formatLabel(story.id, story.type)}
            </div>
            <div className="font-typewriter text-xs sm:text-sm text-foreground truncate">
              {story.title}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <BookmarkButton
              bookId="spook"
              storyId={story.id}
              pageNumber={currentPage}
              theme="archive"
            />
            <Link
              to="/dossier"
              className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-foreground/80 hover:text-stamp"
              title="Open My Dossier"
            >
              <FolderCheck className="h-3.5 w-3.5 text-stamp" />
              <span className="hidden sm:inline">Dossier</span>
            </Link>
            <ReadingPrefsButton theme="archive" />
            <div className="hidden md:block text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
              {currentPage} / {totalPages}
            </div>
            {user ? (
              <button
                onClick={() => supabase.auth.signOut()}
                className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground shrink-0"
                title={user.email ?? undefined}
              >
                Sign out
              </button>
            ) : (
              <Link
                to="/auth"
                search={{ next: "" }}
                className="text-[10px] uppercase tracking-widest font-bold text-stamp hover:opacity-90 px-2.5 py-1 rounded border border-stamp/30 bg-stamp/10 shrink-0"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="relative z-0 flex-1 mx-auto max-w-3xl w-full px-4 md:px-6 py-10 md:py-16 text-fade-reveal">
        {children}
      </main>

      {/* Page navigation */}
      <nav className="sticky bottom-0 z-20 border-t border-foreground/15 bg-paper/85 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between gap-3">
          {prev ? (
            <Link
              to="/story/$storyId/page/$pageNumber"
              params={{ storyId: String(prev.storyId), pageNumber: String(prev.pageNumber) }}
              className="flex items-center gap-2 text-xs uppercase tracking-widest text-foreground/80 hover:text-stamp"
            >
              <ChevronLeft className="h-4 w-4" />
              {prev.storyId === currentStoryId ? "Previous page" : "Previous file"}
            </Link>
          ) : (
            <span />
          )}
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums md:hidden">
            {currentPage} / {totalPages}
          </div>
          {next ? (
            <Link
              to="/story/$storyId/page/$pageNumber"
              params={{ storyId: String(next.storyId), pageNumber: String(next.pageNumber) }}
              className="flex items-center gap-2 text-xs uppercase tracking-widest text-foreground/80 hover:text-stamp"
            >
              {next.storyId === currentStoryId ? "Next page" : "Next file"}
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span />
          )}
        </div>
      </nav>

      {/* Index drawer */}
      {indexOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm"
          onClick={() => setIndexOpen(false)}
        >
          <aside
            className="absolute left-0 top-0 h-full w-full max-w-md bg-paper paper-texture shadow-2xl border-r-2 border-foreground/40 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-paper/95 backdrop-blur border-b border-foreground/20 px-6 py-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-stamp font-bold">
                  Case Index
                </div>
                <div className="font-typewriter text-lg">SPOOK</div>
              </div>
              <button onClick={() => setIndexOpen(false)} className="p-1 hover:text-stamp">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-foreground/15 bg-foreground/5 flex flex-wrap gap-2 text-[10px] uppercase tracking-widest">
              <Link
                to="/dossier"
                onClick={() => setIndexOpen(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stamp text-stamp font-bold hover:bg-stamp hover:text-paper transition-all"
              >
                <FolderCheck className="h-3 w-3" />
                My Dossier
              </Link>
              <Link
                to="/blue-skies"
                onClick={() => setIndexOpen(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-foreground/20 text-foreground hover:bg-foreground/10 transition-all"
              >
                <BookOpen className="h-3 w-3" />
                Under Blue Skies
              </Link>
            </div>
            <ol className="px-2 py-2">
              {storyIndex.map((s) => {
                const active = s.id === currentStoryId;
                return (
                  <li key={s.id}>
                    <Link
                      to="/story/$storyId/page/$pageNumber"
                      params={{ storyId: String(s.id), pageNumber: "1" }}
                      onClick={() => setIndexOpen(false)}
                      className={`grid grid-cols-[2.5rem_1fr_auto] gap-2 items-baseline px-4 py-2 text-xs border-l-2 ${
                        active
                          ? "border-stamp bg-foreground/5"
                          : "border-transparent hover:border-foreground/40 hover:bg-foreground/5"
                      }`}
                    >
                      <span className="font-data text-muted-foreground tabular-nums">
                        {String(s.id).padStart(2, "0")}
                      </span>
                      <span
                        className={`font-typewriter truncate ${active ? "text-stamp" : "text-foreground"}`}
                      >
                        {s.title}
                      </span>
                      <span className="font-data text-[9px] uppercase tracking-widest text-muted-foreground">
                        [{s.type}]
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      )}
    </div>
  );
}
