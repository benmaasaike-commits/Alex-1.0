import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { BOOKS } from "@/lib/books";
import { loadResumePosition, type Position } from "@/lib/progress";
import { blueTitleOf } from "@/lib/books";
import { LibraryTour, replayTour } from "@/components/library/LibraryTour";
import { getStory } from "@/lib/spook";
import { ArrowRight, HelpCircle } from "lucide-react";
import { BookDoodles } from "@/components/doodles/BookDoodles";
import { AmbientSprites } from "@/components/doodles/AmbientSprites";
import { ReadingPrefsButton } from "@/lib/reading-prefs";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Library — Two collections, one reader" },
      {
        name: "description",
        content:
          "A shelf for two books: Under Blue Skies, a collection of love stories, and SPOOK, a horror anthology of recovered documents. Keep your place and save the lines you love.",
      },
      { property: "og:title", content: "The Library — Two collections, one reader" },
      {
        property: "og:description",
        content:
          "Under Blue Skies and SPOOK, side by side. Read, highlight, and sync across devices.",
      },
    ],
  }),
  component: LibraryHome,
});

function LibraryHome() {
  const [user, setUser] = useState<User | null>(null);
  const [resume, setResume] = useState<Record<string, Position | null>>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data?.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const entries = await Promise.all(
        BOOKS.map(async (b) => [b.id, await loadResumePosition(b.id)] as const),
      );
      if (alive) setResume(Object.fromEntries(entries));
    })();
    return () => {
      alive = false;
    };
  }, [user]);

  return (
    <div className="theme-blue-skies min-h-screen sky-wash petal-grain relative overflow-hidden">
      <AmbientSprites book="blue-skies" />
      <LibraryTour />

      <header className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 sm:pt-10 relative z-10">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="font-book text-xs sm:text-sm tracking-[0.18em] sm:tracking-[0.2em] uppercase text-foreground flex items-center gap-2 sm:gap-3 shrink-0">
            <span>The Library</span>
            <ReadingPrefsButton theme="blue" />
          </div>
          <nav className="flex items-center gap-1.5 sm:gap-2 font-body text-xs shrink-0">
            <button
              onClick={replayTour}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-muted-foreground hover:bg-primary/10 hover:text-foreground transition-colors"
            >
              <HelpCircle className="h-3.5 w-3.5" /> How it works
            </button>
            <Link
              to="/dossier"
              className="hidden sm:inline-block rounded-full px-3 py-1.5 text-muted-foreground hover:bg-primary/10 hover:text-foreground transition-colors"
            >
              My dossier
            </Link>
            {user ? (
              <button
                onClick={() => supabase.auth.signOut()}
                className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-primary/10 transition-colors shrink-0"
                title={user.email ?? undefined}
              >
                Sign out
              </button>
            ) : (
              <Link
                to="/auth"
                search={{ next: "" }}
                className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-all shrink-0 flex items-center gap-1"
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>

        <div className="mx-auto max-w-2xl py-10 sm:py-14 text-center md:py-20">
          <p className="font-body text-[10px] sm:text-[11px] uppercase tracking-[0.35em] text-muted-foreground">
            Two collections · one reader
          </p>
          <h1 className="mt-3 sm:mt-4 font-book text-3xl sm:text-4xl leading-tight text-foreground md:text-5xl">
            Choose a book, and it will remember you.
          </h1>
          <p className="mt-4 sm:mt-5 font-body text-sm sm:text-base leading-relaxed text-muted-foreground">
            Your page, your highlights, and your soundtracks follow you from one device to the next.
          </p>

          {!user && (
            <div className="mt-8 rounded-2xl sm:rounded-3xl border border-primary/30 bg-card/90 p-5 sm:p-6 shadow-xl book-shadow backdrop-blur-sm max-w-md mx-auto text-left">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-book text-sm sm:text-base font-bold text-foreground">
                  Sign In for 30-Day Session
                </span>
                <span className="font-body text-[10px] uppercase tracking-wider text-primary font-bold bg-primary/10 px-2.5 py-0.5 rounded-full">
                  OTP Passcode
                </span>
              </div>
              <p className="font-body text-xs text-muted-foreground mb-4">
                Enter your email to receive a 6-digit access code and save your bookmarks &
                highlights.
              </p>
              <Link
                to="/auth"
                search={{ next: "" }}
                className="w-full rounded-full bg-primary py-3 px-5 text-center font-body text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2"
              >
                <span>Sign In / Enter Email</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-2">
          {BOOKS.map((b) => {
            const pos = resume[b.id];
            const resumeLabel =
              pos &&
              (b.id === "blue-skies"
                ? blueTitleOf(pos.storyId)
                : (getStory(pos.storyId)?.title ?? `File ${pos.storyId}`));
            return (
              <article
                key={b.id}
                className={`group relative overflow-hidden rounded-3xl border border-border book-shadow ${
                  b.theme === "blue-skies" ? "bg-card" : "bg-[oklch(0.22_0.01_300)]"
                }`}
              >
                {b.theme === "blue-skies" ? (
                  <div className="sky-wash absolute inset-x-0 top-0 h-40 opacity-90" />
                ) : (
                  <div className="scanline absolute inset-0 opacity-30" />
                )}

                <div className="relative p-7 md:p-9">
                  <div
                    className={`font-body text-[10px] uppercase tracking-[0.32em] ${
                      b.theme === "blue-skies" ? "text-primary" : "text-[oklch(0.65_0.13_27)]"
                    }`}
                  >
                    {b.subtitle}
                  </div>
                  <h2
                    className={`mt-3 ${
                      b.theme === "blue-skies"
                        ? "font-book text-3xl text-foreground"
                        : "font-typewriter text-3xl text-[oklch(0.9_0.012_80)]"
                    }`}
                  >
                    {b.title}
                  </h2>
                  <div
                    className={`mt-1 font-body text-xs ${
                      b.theme === "blue-skies"
                        ? "text-muted-foreground"
                        : "text-[oklch(0.9_0.012_80)]/60"
                    }`}
                  >
                    by {b.author}
                  </div>
                  <p
                    className={`mt-5 font-body text-sm leading-relaxed ${
                      b.theme === "blue-skies"
                        ? "text-muted-foreground"
                        : "text-[oklch(0.9_0.012_80)]/75"
                    }`}
                  >
                    {b.blurb}
                  </p>

                  <div
                    className={`mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-[11px] uppercase tracking-[0.2em] ${
                      b.theme === "blue-skies"
                        ? "text-muted-foreground"
                        : "text-[oklch(0.9_0.012_80)]/55"
                    }`}
                  >
                    <span>{b.pieces} pieces</span>
                    <span>·</span>
                    <span>{b.pages} pages</span>
                  </div>

                  <BookDoodles bookId={b.id} className="mt-6" />

                  {/* Preorder Links for Lulu & Selar */}
                  <div className="mt-6 pt-5 border-t border-border/40">
                    <div
                      className={`font-mono text-[9px] uppercase tracking-[0.2em] font-bold ${
                        b.theme === "blue-skies" ? "text-primary" : "text-[oklch(0.65_0.13_27)]"
                      }`}
                    >
                      Pre-order Copies:
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <a
                        href={
                          b.id === "spook"
                            ? "https://www.lulu.com/shop/blex-wakabi/spook/ebook/product-q6qgygn.html"
                            : "https://www.lulu.com/shop/blex-wakabi/under-blue-skies/ebook/product-yve4rv2.html"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-[10px] uppercase font-bold transition-all shadow-sm ${
                          b.theme === "blue-skies"
                            ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                            : "border-[oklch(0.65_0.13_27)]/40 bg-[oklch(0.65_0.13_27)]/10 text-[oklch(0.9_0.012_80)] hover:bg-[oklch(0.65_0.13_27)]/20"
                        }`}
                      >
                        Lulu Pre-order ↗
                      </a>
                      <a
                        href={
                          b.id === "spook"
                            ? "https://selar.com/df1bf77381"
                            : "https://selar.com/2155181457"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-[10px] uppercase font-bold transition-all shadow-sm ${
                          b.theme === "blue-skies"
                            ? "border-border bg-card text-foreground hover:bg-primary/10"
                            : "border-[oklch(0.9_0.012_80)]/30 bg-black/40 text-[oklch(0.9_0.012_80)] hover:bg-black/60"
                        }`}
                      >
                        Selar Pre-order ↗
                      </a>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to={b.path}
                      className={`inline-flex items-center gap-2 font-body text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-90 ${
                        b.theme === "blue-skies"
                          ? "rounded-full bg-primary px-5 py-3 text-primary-foreground"
                          : "bg-[oklch(0.9_0.012_80)] px-5 py-3 text-[oklch(0.18_0_0)]"
                      }`}
                    >
                      Open book <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    {pos && b.id === "blue-skies" && (
                      <Link
                        to="/blue-skies/story/$storyId/page/$pageNumber"
                        params={{
                          storyId: String(pos.storyId),
                          pageNumber: String(pos.pageNumber),
                        }}
                        className="rounded-full border border-border px-4 py-3 font-body text-xs text-foreground hover:bg-primary/10"
                      >
                        Resume · {resumeLabel}
                      </Link>
                    )}
                    {pos && b.id === "spook" && (
                      <Link
                        to="/story/$storyId/page/$pageNumber"
                        params={{
                          storyId: String(pos.storyId),
                          pageNumber: String(pos.pageNumber),
                        }}
                        className="border border-[oklch(0.9_0.012_80)]/40 px-4 py-3 font-body text-xs uppercase tracking-[0.2em] text-[oklch(0.9_0.012_80)] hover:bg-[oklch(0.9_0.012_80)]/10"
                      >
                        Resume · {resumeLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-12 text-center font-body text-xs text-muted-foreground">
          {user
            ? "Signed in — your place and highlights sync automatically."
            : "Reading as a guest. Sign in any time to sync your place and highlights."}
        </p>
      </main>
    </div>
  );
}
