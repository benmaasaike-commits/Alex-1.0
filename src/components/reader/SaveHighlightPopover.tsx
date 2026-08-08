import { useEffect, useState } from "react";
import { Check, FolderPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { BookId } from "@/lib/books";
import {
  SUGGESTED_COLLECTIONS,
  ensureCollection,
  listCollections,
  saveHighlight,
  type Collection,
} from "@/lib/collections";

interface Props {
  bookId: BookId;
  storyId: number;
  pageNumber: number;
  quote: string;
  theme?: "archive" | "blue";
  onDone: () => void;
}

/** Small picker shown after "Save" — files the passage into a named collection. */
export function SaveHighlightPopover({
  bookId,
  storyId,
  pageNumber,
  quote,
  theme = "archive",
  onDone,
}: Props) {
  const blue = theme === "blue";
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    let alive = true;
    listCollections(bookId)
      .then((c) => alive && setCollections(c))
      .catch((e) => toast.error(e instanceof Error ? e.message : "Could not load collections"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [bookId]);

  const commit = async (collectionId: string | null) => {
    setBusy(true);
    try {
      await saveHighlight({ bookId, storyId, pageNumber, quote, collectionId });
      toast.success(blue ? "Saved to your dossier" : "Filed in your dossier");
      onDone();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Save failed";
      toast.error(msg === "not-signed-in" ? "Sign in to save highlights" : msg);
    } finally {
      setBusy(false);
    }
  };

  const commitNamed = async (name: string) => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const c = await ensureCollection(bookId, name);
      setCollections((prev) => (prev.some((p) => p.id === c.id) ? prev : [...prev, c]));
      await saveHighlight({ bookId, storyId, pageNumber, quote, collectionId: c.id });
      toast.success(`Filed in “${c.name}”`);
      onDone();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Save failed";
      toast.error(msg === "not-signed-in" ? "Sign in to save highlights" : msg);
    } finally {
      setBusy(false);
    }
  };

  const shell = blue
    ? "w-64 rounded-2xl border border-border bg-card p-3 book-shadow"
    : "w-64 border border-foreground/25 bg-paper p-3 shadow-2xl";
  const row = blue
    ? "flex w-full items-center justify-between gap-2 rounded-full px-3 py-2 text-left font-body text-xs text-foreground hover:bg-primary/10"
    : "flex w-full items-center justify-between gap-2 px-3 py-2 text-left font-mono text-[11px] uppercase tracking-widest text-foreground hover:bg-stamp hover:text-paper";
  const input = blue
    ? "w-full rounded-full border border-border bg-background px-3 py-2 font-body text-xs text-foreground"
    : "w-full border border-foreground/25 bg-background px-2 py-1.5 font-mono text-[11px] text-foreground";

  const suggestions = SUGGESTED_COLLECTIONS.filter(
    (s) => !collections.some((c) => c.name.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div className={shell} role="dialog" aria-label="File this passage">
      <div
        className={
          blue
            ? "px-1 font-body text-[10px] uppercase tracking-[0.28em] text-primary"
            : "px-1 font-mono text-[10px] uppercase tracking-[0.28em] text-stamp"
        }
      >
        File this passage
      </div>

      <div className="mt-2 max-h-48 space-y-0.5 overflow-y-auto">
        <button onClick={() => commit(null)} disabled={busy} className={row}>
          Unsorted <Check className="h-3 w-3 opacity-50" />
        </button>
        {loading && (
          <div className="flex items-center gap-2 px-3 py-2 font-body text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" /> Loading…
          </div>
        )}
        {collections.map((c) => (
          <button key={c.id} onClick={() => commit(c.id)} disabled={busy} className={row}>
            {c.name} <Check className="h-3 w-3 opacity-50" />
          </button>
        ))}
        {suggestions.map((s) => (
          <button key={s} onClick={() => commitNamed(s)} disabled={busy} className={row}>
            {s} <FolderPlus className="h-3 w-3 opacity-50" />
          </button>
        ))}
      </div>

      <form
        className="mt-3 flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          void commitNamed(newName);
        }}
      >
        <label className="sr-only" htmlFor={`new-collection-${storyId}-${pageNumber}`}>
          New collection name
        </label>
        <input
          id={`new-collection-${storyId}-${pageNumber}`}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New collection…"
          className={input}
        />
        <button
          type="submit"
          disabled={busy || !newName.trim()}
          className={
            blue
              ? "rounded-full bg-primary px-3 py-2 font-body text-[11px] text-primary-foreground disabled:opacity-40"
              : "border border-stamp px-2 py-1.5 font-mono text-[10px] uppercase tracking-widest text-stamp hover:bg-stamp hover:text-paper disabled:opacity-40"
          }
        >
          Add
        </button>
      </form>
    </div>
  );
}
