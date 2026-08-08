import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { blueSkies, type BlueStory } from "@/lib/books";
import { ChevronLeft, ChevronRight, List, X, Home } from "lucide-react";
import { ReadingPrefsButton, useReadingPrefs } from "@/lib/reading-prefs";
import { AmbientSprites } from "@/components/doodles/AmbientSprites";
import { BookmarkButton } from "@/components/reader/BookmarkButton";

interface Props {
  story: BlueStory;
  currentPage: number;
  prev: { storyId: number; pageNumber: number } | null;
  next: { storyId: number; pageNumber: number } | null;
  children: ReactNode;
}

export function BlueShell({ story, currentPage, prev, next, children }: Props) {
  const [indexOpen, setIndexOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { style, reduceMotion } = useReadingPrefs();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data?.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  return (
    <div
      style={style}
      className={`theme-blue-skies reader-surface flex min-h-screen flex-col sky-wash petal-grain relative w-full max-w-full overflow-x-hidden ${
        reduceMotion ? " reader-reduced-motion" : ""
      }`}
    >
      <AmbientSprites book="blue-skies" />
      <header className="sticky top-0 z-20 border-b border-border bg-card/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4 py-2.5 sm:py-3 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-body text-xs text-muted-foreground hover:text-foreground transition-colors"
              title="Exit Reader to Home Dashboard"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <span className="text-muted-foreground/30">·</span>
            <button
              onClick={() => setIndexOpen(true)}
              className="inline-flex items-center gap-1.5 font-body text-xs text-muted-foreground hover:text-foreground"
            >
              <List className="h-4 w-4" /> Contents
            </button>
          </div>

          <div className="min-w-0 flex-1 text-center px-1">
            <div className="truncate font-body text-[9px] uppercase tracking-[0.22em] sm:tracking-[0.28em] text-primary/80">
              {story.kicker}
            </div>
            <div className="truncate font-book text-xs sm:text-sm text-foreground">
              {story.title}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <BookmarkButton
              bookId="blue-skies"
              storyId={story.id}
              pageNumber={currentPage}
              theme="blue"
            />
            <ReadingPrefsButton theme="blue" />
            <span className="hidden font-body text-[11px] tabular-nums text-muted-foreground md:block">
              {currentPage} / {story.pages.length}
            </span>
            {user ? (
              <Link
                to="/dossier"
                className="font-body text-xs text-muted-foreground hover:text-foreground hidden sm:inline"
              >
                Dossier
              </Link>
            ) : (
              <Link
                to="/auth"
                search={{ next: "" }}
                className="font-body text-xs font-semibold text-primary hover:opacity-90 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 shrink-0"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-3 sm:px-5 py-6 sm:py-10 md:py-16 overflow-hidden">
        {children}
      </main>

      <nav className="sticky bottom-0 z-20 border-t border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3 font-body text-xs">
          {prev ? (
            <Link
              to="/blue-skies/story/$storyId/page/$pageNumber"
              params={{ storyId: String(prev.storyId), pageNumber: String(prev.pageNumber) }}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary"
            >
              <ChevronLeft className="h-4 w-4" />
              {prev.storyId === story.id ? "Back" : "Previous piece"}
            </Link>
          ) : (
            <Link to="/blue-skies" className="text-muted-foreground hover:text-primary">
              Cover
            </Link>
          )}
          <span className="tabular-nums text-muted-foreground md:hidden">
            {currentPage} / {story.pages.length}
          </span>
          {next ? (
            <Link
              to="/blue-skies/story/$storyId/page/$pageNumber"
              params={{ storyId: String(next.storyId), pageNumber: String(next.pageNumber) }}
              className="inline-flex items-center gap-2 text-foreground hover:text-primary"
            >
              {next.storyId === story.id ? "Next" : "Next piece"}
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link to="/blue-skies" className="text-foreground hover:text-primary">
              The end · back to contents
            </Link>
          )}
        </div>
      </nav>

      {indexOpen && (
        <div
          className="fixed inset-0 z-40 bg-[oklch(0.29_0.045_305)]/50 backdrop-blur-sm"
          onClick={() => setIndexOpen(false)}
        >
          <aside
            className="absolute left-0 top-0 h-full w-full max-w-sm overflow-y-auto border-r border-border bg-card sky-wash"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card/90 px-5 py-4 backdrop-blur">
              <div>
                <div className="font-body text-[10px] uppercase tracking-[0.3em] text-primary">
                  Contents
                </div>
                <div className="font-book text-lg text-foreground">Under Blue Skies</div>
              </div>
              <button onClick={() => setIndexOpen(false)} className="p-1 hover:text-primary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ol className="px-2 py-2">
              {blueSkies.index.map((s) => {
                const active = s.id === story.id;
                return (
                  <li key={s.id}>
                    <Link
                      to="/blue-skies/story/$storyId/page/$pageNumber"
                      params={{ storyId: String(s.id), pageNumber: "1" }}
                      onClick={() => setIndexOpen(false)}
                      className={`block rounded-xl px-4 py-2.5 ${
                        active ? "bg-primary/10" : "hover:bg-primary/5"
                      }`}
                    >
                      <span
                        className={`block font-book text-sm ${
                          active ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {s.title}
                      </span>
                      <span className="mt-0.5 block font-body text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                        {s.kicker} · {s.pageCount}p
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
