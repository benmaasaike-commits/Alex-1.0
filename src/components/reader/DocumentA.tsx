import { formatLabel, type Story, type StoryPage } from "@/lib/spook";

interface Props {
  story: Story;
  page: StoryPage;
  pageNumber: number;
  isTitlePage: boolean;
}

/** Type A — Archival File. Typewriter on aged paper with stamp. */
export function DocumentA({ story, page, pageNumber, isTitlePage }: Props) {
  const lines = page.text.split(/\n/);
  return (
    <article className="relative bg-paper text-foreground shadow-[0_20px_50px_-20px_rgba(0,0,0,0.4)] border border-foreground/15 paper-texture">
      {/* Stamp */}
      <div className="absolute top-3 right-3 sm:top-6 sm:right-6 -rotate-6 border-2 border-stamp text-stamp px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10px] uppercase tracking-widest font-bold opacity-80">
        Archived
      </div>

      {/* Header */}
      <header className="px-5 pt-8 pb-5 sm:px-10 sm:pt-10 sm:pb-6 border-b border-foreground/20">
        <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-muted-foreground pr-20 sm:pr-24 break-words">
          Bureau of the Unexplained · File {String(story.id).padStart(2, "0")}/54
        </div>
        {isTitlePage ? (
          <h1 className="mt-3 font-typewriter text-2xl sm:text-4xl md:text-5xl uppercase tracking-tight break-words">
            {story.title}
          </h1>
        ) : (
          <div className="mt-2 font-typewriter text-sm text-foreground/70 break-words">
            {story.title} <span className="text-muted-foreground">— cont.</span>
          </div>
        )}
        {isTitlePage && story.subtitle && (
          <div className="mt-2 text-xs italic text-muted-foreground break-words">
            {story.subtitle}
          </div>
        )}
      </header>

      {/* Body */}
      <div
        className="reader-type px-5 py-6 sm:px-10 sm:py-10 font-typewriter text-foreground whitespace-pre-wrap break-words animate-ink-fade"
        style={{ ["--reader-base" as string]: "0.95rem" }}
      >
        {lines.map((line, i) => (
          <p key={i} className={line.trim() === "" ? "h-4" : ""}>
            {line || "\u00A0"}
          </p>
        ))}
      </div>

      {/* Footer */}
      <footer className="px-5 py-3 sm:px-10 sm:py-4 border-t border-foreground/20 flex justify-between gap-2 text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground">
        <span className="truncate">{formatLabel(story.id, story.type)}</span>
        <span className="tabular-nums shrink-0">
          Page {pageNumber} / {story.pageCount}
        </span>
      </footer>
    </article>
  );
}
