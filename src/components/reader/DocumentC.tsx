import { formatLabel, type Story, type StoryPage } from "@/lib/spook";

interface Props {
  story: Story;
  page: StoryPage;
  pageNumber: number;
  isTitlePage: boolean;
}

/** Type C — Official Report. Header metadata (OB/No., Date, Location). */
export function DocumentC({ story, page, pageNumber, isTitlePage }: Props) {
  const text = page.text;
  // Extract simple metadata if present
  const meta = {
    ob: text.match(/OB[\s/.]*No[.:]?\s*([A-Z0-9/-]+)/i)?.[1],
    date: text
      .match(/DATE\s*[:-]?\s*([A-Za-z0-9/.\s,]+)/i)?.[1]
      ?.split("\n")[0]
      ?.trim(),
    loc: text
      .match(/LOCATION\s*[:-]?\s*([A-Za-z0-9-.\s,]+)/i)?.[1]
      ?.split("\n")[0]
      ?.trim(),
  };
  const lines = text.split(/\n/);

  // Parse advanced metadata with fallback regex
  const advancedMeta = {
    ob:
      text.match(/OB[\s/.]*No[.:]?\s*([A-Z0-9/-]+)/i)?.[1] ||
      `SPOOK/${String(story.id).padStart(2, "0")}-${pageNumber}`,
    date:
      text
        .match(/DATE\s*[:-]?\s*([A-Za-z0-9/.\s,]+)/i)?.[1]
        ?.split("\n")[0]
        ?.trim() || "ARCHIVE PENDING",
    loc:
      text
        .match(/LOCATION\s*[:-]?\s*([A-Za-z0-9-.\s,]+)/i)?.[1]
        ?.split("\n")[0]
        ?.trim() || "UNKNOWN SECTOR",
    classification: text.match(/CLASSIFICATION\s*[:-]?\s*([A-Z]+)/i)?.[1] || "EYES ONLY",
  };

  return (
    <article className="relative bg-paper text-foreground border-2 border-foreground/60 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.4)]">
      <header className="bg-foreground text-background px-5 py-3 sm:px-8 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.35em] text-background/80 truncate">
            {advancedMeta.classification} — RESTRICTED DOCUMENT
          </div>
          <div className="border border-background/40 px-2 py-0.5 text-[9px] uppercase tracking-widest shrink-0">
            {String(story.id).padStart(2, "0")}/54
          </div>
        </div>
        {isTitlePage ? (
          <h1 className="mt-2 font-typewriter text-2xl sm:text-3xl md:text-4xl uppercase break-words">
            {story.title}
          </h1>
        ) : (
          <div className="mt-1 font-typewriter text-sm break-words">{story.title} — CONTINUED</div>
        )}
      </header>

      {(isTitlePage || pageNumber === 1) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 border-b border-foreground/30 px-5 py-3 sm:px-8 sm:py-4 text-[10px] font-data uppercase bg-foreground/[0.02]">
          <div className="min-w-0">
            <div className="text-muted-foreground tracking-widest text-[8px] font-bold">OB/NO.</div>
            <div className="mt-1 break-words font-bold">{advancedMeta.ob}</div>
          </div>
          <div className="min-w-0">
            <div className="text-muted-foreground tracking-widest text-[8px] font-bold">DATE</div>
            <div className="mt-1 break-words font-bold">{advancedMeta.date}</div>
          </div>
          <div className="min-w-0">
            <div className="text-muted-foreground tracking-widest text-[8px] font-bold">
              LOCATION
            </div>
            <div className="mt-1 break-words font-bold">{advancedMeta.loc}</div>
          </div>
          <div className="min-w-0">
            <div className="text-muted-foreground tracking-widest text-[8px] font-bold">DEPT.</div>
            <div className="mt-1 break-words font-bold">SPOOK-BUREAU</div>
          </div>
        </div>
      )}

      <div
        className="reader-type px-5 py-6 sm:px-8 sm:py-8 font-mono whitespace-pre-wrap break-words animate-ink-fade"
        style={{ ["--reader-base" as string]: "0.875rem" }}
      >
        {lines.map((line, i) => (
          <p key={i} className={line.trim() === "" ? "h-3" : "mb-1"}>
            {line || "\u00A0"}
          </p>
        ))}
      </div>

      <footer className="border-t-2 border-foreground/60 px-5 py-3 sm:px-8 flex justify-between gap-2 text-[9px] sm:text-[10px] uppercase tracking-widest text-muted-foreground font-data">
        <span className="truncate">{formatLabel(story.id, story.type)}</span>
        <span className="tabular-nums shrink-0">
          Page {pageNumber} of {story.pageCount}
        </span>
      </footer>
    </article>
  );
}
