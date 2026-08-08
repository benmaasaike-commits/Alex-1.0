import { AmbientSprites } from "@/components/doodles/AmbientSprites";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { blueSkies, blueFrontMatter } from "@/lib/books";
import { loadResumePosition, type Position } from "@/lib/progress";
import { ArrowRight, BookHeart } from "lucide-react";

export const Route = createFileRoute("/blue-skies/")({
  head: () => ({
    meta: [
      { title: "Under Blue Skies — A Collection of Love Stories" },
      {
        name: "description",
        content:
          "Under Blue Skies by Blex Wakabi: forty-seven stories, letters, legends and eulogies about loving anyway, plus eleven closing poems.",
      },
      { property: "og:title", content: "Under Blue Skies — A Collection of Love Stories" },
      {
        property: "og:description",
        content:
          "Forty-seven pieces and eleven poems about loving anyway. Read a page at a time and keep the lines that stay with you.",
      },
    ],
  }),
  component: BlueCover,
});

function BlueCover() {
  const stories = blueSkies.index.filter((s) => s.kind === "story");
  const poems = blueSkies.index.filter((s) => s.kind === "poem");
  const [pos, setPos] = useState<Position | null>(null);
  const poem = blueFrontMatter.slice(2);

  useEffect(() => {
    let alive = true;
    loadResumePosition("blue-skies").then((p) => alive && setPos(p));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="theme-blue-skies min-h-screen sky-wash petal-grain relative w-full max-w-full overflow-x-hidden">
      <AmbientSprites book="blue-skies" />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-6 sm:pt-8">
        <Link
          to="/"
          className="font-body text-[11px] uppercase tracking-[0.3em] text-muted-foreground hover:text-foreground"
        >
          ← Library
        </Link>
      </div>

      {/* Cover */}
      <header className="mx-auto max-w-4xl px-3 sm:px-6 pt-6 sm:pt-10 pb-12 sm:pb-16 text-center md:pt-16">
        <div className="animate-petal-rise mx-auto max-w-2xl rounded-2xl sm:rounded-[2rem] border border-border bg-card/80 book-shadow px-4 py-8 sm:px-7 sm:py-14 md:px-14 md:py-20 backdrop-blur-sm">
          <BookHeart className="mx-auto h-7 w-7 text-primary" />
          <p className="mt-4 sm:mt-6 font-body text-[10px] sm:text-[11px] uppercase tracking-[0.3em] sm:tracking-[0.4em] text-muted-foreground">
            A Collection of Love Stories
          </p>
          <h1 className="mt-4 sm:mt-5 font-book text-3xl sm:text-4xl md:text-6xl leading-[1.15] text-foreground break-words">
            Under
            <br />
            Blue Skies
          </h1>
          <div className="mx-auto mt-6 sm:mt-8 h-px w-20 sm:w-24 bg-primary/40" />
          <p className="mt-6 sm:mt-8 font-book text-xs sm:text-sm italic text-muted-foreground break-words">
            {blueFrontMatter[0]}
          </p>
          <p className="mt-2 font-body text-[10px] sm:text-xs uppercase tracking-[0.3em] text-primary">
            {blueSkies.author}
          </p>

          <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <Link
              to="/blue-skies/story/$storyId/page/$pageNumber"
              params={{ storyId: "1", pageNumber: "1" }}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 sm:px-6 py-2.5 sm:py-3 font-body text-xs uppercase tracking-[0.2em] text-primary-foreground hover:opacity-90"
            >
              Begin reading <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {pos && (
              <Link
                to="/blue-skies/story/$storyId/page/$pageNumber"
                params={{ storyId: String(pos.storyId), pageNumber: String(pos.pageNumber) }}
                className="rounded-full border border-border px-5 sm:px-6 py-2.5 sm:py-3 font-body text-xs uppercase tracking-[0.2em] text-foreground hover:bg-primary/10"
              >
                Resume
              </Link>
            )}
          </div>
        </div>

        {/* Title poem */}
        <div className="mx-auto mt-10 sm:mt-14 max-w-xl space-y-2.5 sm:space-y-3 font-book text-xs sm:text-sm leading-relaxed text-muted-foreground/90 px-2 break-words">
          {poem.map((line) => (
            <p key={line} className="italic">
              {line}
            </p>
          ))}
        </div>
      </header>

      {/* Contents */}
      <main className="mx-auto max-w-4xl px-3 sm:px-6 pb-20 sm:pb-24">
        <Section title="The Stories" caption={`${stories.length} pieces`}>
          {stories.map((s) => (
            <li key={s.id}>
              <Link
                to="/blue-skies/story/$storyId/page/$pageNumber"
                params={{ storyId: String(s.id), pageNumber: "1" }}
                className="group grid grid-cols-[1.8rem_1fr_auto] sm:grid-cols-[2.5rem_1fr_auto] items-baseline gap-2 sm:gap-4 rounded-xl sm:rounded-2xl px-2.5 sm:px-3 py-3 sm:py-4 transition-colors hover:bg-card/70 min-w-0"
              >
                <span className="font-body text-xs tabular-nums text-muted-foreground">
                  {String(s.id).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="block font-book text-sm sm:text-base text-foreground group-hover:text-primary break-words">
                    {s.title}
                  </span>
                  <span className="mt-0.5 sm:mt-1 block font-body text-[9px] uppercase tracking-[0.22em] text-primary/70">
                    {s.kicker}
                  </span>
                  {s.subtitle && (
                    <span className="mt-0.5 sm:mt-1 block truncate font-body text-xs text-muted-foreground">
                      {s.subtitle}
                    </span>
                  )}
                </span>
                <span className="font-body text-[10px] sm:text-[11px] tabular-nums text-muted-foreground">
                  {s.pageCount}p
                </span>
              </Link>
            </li>
          ))}
        </Section>

        <Section title="Eleven Poems" caption="to close the collection">
          {poems.map((s) => (
            <li key={s.id}>
              <Link
                to="/blue-skies/story/$storyId/page/$pageNumber"
                params={{ storyId: String(s.id), pageNumber: "1" }}
                className="group flex items-baseline justify-between gap-3 sm:gap-4 rounded-xl sm:rounded-2xl px-2.5 sm:px-3 py-3 sm:py-3.5 transition-colors hover:bg-card/70 min-w-0"
              >
                <span className="font-book text-sm sm:text-base text-foreground group-hover:text-primary min-w-0 truncate">
                  {s.title}
                </span>
                <span className="font-body text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-primary/70 shrink-0">
                  A Poem
                </span>
              </Link>
            </li>
          ))}
        </Section>
      </main>
    </div>
  );
}

function Section({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-14 first:mt-0">
      <div className="flex items-end justify-between border-b border-border pb-4">
        <h2 className="font-book text-2xl text-foreground">{title}</h2>
        <span className="font-body text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          {caption}
        </span>
      </div>
      <ol className="mt-3 divide-y divide-border/60">{children}</ol>
    </section>
  );
}
