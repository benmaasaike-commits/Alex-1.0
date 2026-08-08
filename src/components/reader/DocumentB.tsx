import { formatLabel, type Story, type StoryPage } from "@/lib/spook";

interface Props {
  story: Story;
  page: StoryPage;
  pageNumber: number;
  isTitlePage: boolean;
}

/** Type B — Field Transcript. Monospaced, dialog-aware. */
export function DocumentB({ story, page, pageNumber, isTitlePage }: Props) {
  const lines = page.text.split(/\n/);
  return (
    <article className="relative bg-[oklch(0.94_0.008_80)] text-foreground border border-foreground/25 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.4)]">
      <header className="border-b-2 border-dashed border-foreground/40 px-5 py-4 sm:px-8 sm:py-5 flex flex-wrap justify-between items-baseline gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-stamp font-bold">
            Recovered Transcript
          </div>
          {isTitlePage ? (
            <h1 className="mt-1 font-typewriter text-2xl sm:text-3xl md:text-4xl tracking-tight break-words">
              {story.title}
            </h1>
          ) : (
            <div className="mt-1 font-typewriter text-sm text-foreground/70 break-words">
              {story.title} <span className="text-muted-foreground">— cont.</span>
            </div>
          )}
        </div>
        <div className="font-data text-[10px] uppercase tracking-widest text-muted-foreground shrink-0">
          {String(story.id).padStart(2, "0")}/54
        </div>
      </header>

      <div
        className="reader-type px-5 py-6 sm:px-8 sm:py-8 font-mono whitespace-pre-wrap break-words animate-ink-fade"
        style={{ ["--reader-base" as string]: "0.875rem" }}
      >
        {lines.map((line, i) => {
          const speakerMatch = line.match(/^(\s*)([A-Z][A-Z_ ]{1,20})\s*[:-]\s*(.*)$/);
          if (speakerMatch) {
            const [, indent, speaker, rest] = speakerMatch;
            return (
              <p key={i} className="mb-2">
                {indent}
                <span className="font-bold text-stamp">{speaker}:</span> {rest}
              </p>
            );
          }
          return (
            <p key={i} className={line.trim() === "" ? "h-3" : "mb-1"}>
              {line || "\u00A0"}
            </p>
          );
        })}
      </div>

      <footer className="border-t border-foreground/25 px-5 py-3 sm:px-8 flex justify-between gap-2 text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground font-data">
        <span className="truncate">{formatLabel(story.id, story.type)}</span>
        <span className="tabular-nums shrink-0">
          {String(pageNumber).padStart(3, "0")} / {String(story.pageCount).padStart(3, "0")}
        </span>
      </footer>
    </article>
  );
}
