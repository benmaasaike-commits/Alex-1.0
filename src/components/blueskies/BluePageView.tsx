import type { BluePage, BlueStory } from "@/lib/books";

export function BluePageView({
  story,
  page,
  pageNumber,
}: {
  story: BlueStory;
  page: BluePage;
  pageNumber: number;
}) {
  const isPoem = story.kind === "poem";
  const first = pageNumber === 1;
  const paragraphs = page.text.split("\n\n");

  return (
    <article className="animate-petal-rise rounded-2xl sm:rounded-[1.75rem] border border-border bg-card/85 book-shadow px-4 py-8 sm:px-8 sm:py-10 md:px-12 md:py-14 backdrop-blur-sm max-w-full overflow-hidden">
      {first && (
        <header className="mb-6 sm:mb-9 text-center">
          <div className="font-body text-[10px] uppercase tracking-[0.34em] text-primary break-words">
            {story.kicker}
          </div>
          <h1 className="mt-3 sm:mt-4 font-book text-2xl sm:text-3xl md:text-4xl leading-snug text-foreground break-words">
            {story.title}
          </h1>
          {story.subtitle && (
            <p className="mx-auto mt-4 sm:mt-5 max-w-md font-book text-xs sm:text-sm italic leading-relaxed text-muted-foreground break-words">
              {story.subtitle}
            </p>
          )}
          <div className="mx-auto mt-6 sm:mt-7 h-px w-16 bg-primary/40" />
        </header>
      )}

      {isPoem ? (
        <pre
          className="reader-type whitespace-pre-wrap break-words max-w-full overflow-x-auto text-center font-book text-foreground"
          style={{ ["--reader-base" as string]: "0.95rem" }}
        >
          {page.text}
        </pre>
      ) : (
        <div
          className="reader-type space-y-4 sm:space-y-5 font-body text-foreground/90 break-words"
          style={{ ["--reader-base" as string]: "1.02rem" }}
        >
          {paragraphs.map((p, i) => (
            <p key={i} className={`break-words ${first && i === 0 ? "drop-cap" : ""}`}>
              {p}
            </p>
          ))}
        </div>
      )}

      <footer className="mt-12 flex items-center justify-center gap-3 font-body text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
        <span className="h-px w-6 bg-border" />
        <span className="tabular-nums">
          {pageNumber} / {story.pages.length}
        </span>
        <span className="h-px w-6 bg-border" />
      </footer>
    </article>
  );
}
