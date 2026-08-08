import { AmbientSprites } from "@/components/doodles/AmbientSprites";
import { createFileRoute, Link } from "@tanstack/react-router";
import { storyIndex, typeLabel } from "@/lib/spook";

export const Route = createFileRoute("/spook")({
  head: () => ({
    meta: [
      { title: "SPOOK — Fifty-Four Documents of the Unexplained" },
      {
        name: "description",
        content:
          "A horror anthology in the form of a recovered case-file archive. Fifty-four documents: dispatches, ledgers, transcripts, and cursed paperwork.",
      },
      { property: "og:title", content: "SPOOK — Fifty-Four Documents of the Unexplained" },
      {
        property: "og:description",
        content: "Fifty-four found documents. Every story a different file.",
      },
    ],
  }),
  component: Cover,
});

function Cover() {
  return (
    <div className="min-h-screen bg-background paper-texture">
      <div className="scanline fixed inset-0 pointer-events-none opacity-40 z-10" />
      <AmbientSprites book="spook" />

      <header className="relative border-b border-foreground/15 bg-paper/60 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24 text-center">
          <Link
            to="/"
            className="absolute left-6 top-6 text-[10px] uppercase tracking-[0.3em] text-muted-foreground hover:text-stamp"
          >
            ← Library
          </Link>
          <div className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground mb-6">
            Fifty-Four Documents of the Unexplained
          </div>
          <h1 className="font-typewriter text-6xl md:text-8xl tracking-tight text-foreground">
            SPOOK
          </h1>
          <p className="mt-4 text-xs md:text-sm text-muted-foreground italic">
            an anthology of folklore, found and recovered
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] uppercase tracking-widest text-foreground/70">
            <span>Dispatches</span>
            <span>·</span>
            <span>Ledgers</span>
            <span>·</span>
            <span>Case Files</span>
            <span>·</span>
            <span>Transcripts</span>
            <span>·</span>
            <span>Recovered Media</span>
          </div>
          <div className="mt-10 flex justify-center gap-6 text-2xl text-stamp select-none">
            <span>✦</span>
            <span>鬼</span>
            <span>✦</span>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Link
              to="/story/$storyId/page/$pageNumber"
              params={{ storyId: "1", pageNumber: "1" }}
              className="inline-flex items-center bg-foreground text-background px-6 py-3 text-xs uppercase tracking-[0.25em] hover:bg-stamp transition-colors"
            >
              Enter Archive
            </Link>
            <Link
              to="/dossier"
              className="inline-flex items-center border border-foreground/40 px-6 py-3 text-xs uppercase tracking-[0.25em] hover:bg-foreground/10 transition-colors"
            >
              My Dossier
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between border-b border-foreground/15 pb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-stamp font-bold">
              Contents
            </div>
            <h2 className="font-typewriter text-2xl mt-1 text-foreground">
              Fifty-four stories, fifty-four formats
            </h2>
          </div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground hidden md:block">
            Archive Classification 54-DOC/UNX
          </div>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          {storyIndex.map((s) => (
            <li key={s.id}>
              <Link
                to="/story/$storyId/page/$pageNumber"
                params={{ storyId: String(s.id), pageNumber: "1" }}
                className="group grid grid-cols-[3rem_1fr_auto] gap-3 items-baseline py-3 border-b border-foreground/10 hover:bg-foreground/5 px-2 -mx-2 transition-colors"
              >
                <span className="font-data text-xs text-muted-foreground tabular-nums">
                  {String(s.id).padStart(2, "0")}
                </span>
                <span className="font-typewriter text-base text-foreground group-hover:text-stamp transition-colors truncate">
                  {s.title}
                </span>
                <span className="font-data text-[10px] uppercase tracking-widest text-muted-foreground">
                  [{s.type}] · {s.pageCount}p
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          {(["A", "B", "C"] as const).map((t) => (
            <div key={t} className="border border-foreground/15 bg-paper/60 p-4">
              <div className="font-data text-[10px] uppercase tracking-widest text-stamp">
                Type [{t}]
              </div>
              <div className="font-typewriter text-lg mt-1">{typeLabel(t)}</div>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                {t === "A" && "Typewritten archival files. Stamps, redactions, weathered paper."}
                {t === "B" && "Recovered transcripts, chats, and hand-passed accounts. Monospaced."}
                {t === "C" && "Official reports with header metadata. OB/No., Date, Location."}
              </p>
            </div>
          ))}
        </div>

        <footer className="mt-24 pt-8 border-t border-foreground/10 text-center text-[10px] uppercase tracking-widest text-muted-foreground">
          Every story, a different document
        </footer>
      </main>
    </div>
  );
}
