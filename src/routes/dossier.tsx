import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
import { blueTitleOf } from "@/lib/books";
import { getStory } from "@/lib/spook";
import { Search, Trash2, ArrowLeft, BookOpen, ExternalLink, FileText } from "lucide-react";
import { toast } from "sonner";
import {
  listCollections,
  moveHighlight,
  ensureCollection,
  type Collection,
} from "@/lib/collections";

interface Highlight {
  id: string;
  book_id: string;
  story_id: number;
  page_number: number;
  quote: string;
  created_at: string;
  collection_id: string | null;
}

export const Route = createFileRoute("/dossier")({
  head: () => ({
    meta: [
      { title: "My Dossier — The Library" },
      {
        name: "description",
        content: "Every passage you've saved from Under Blue Skies and SPOOK, in one place.",
      },
      { property: "og:title", content: "My Dossier — The Library" },
      { property: "og:description", content: "Your saved passages and reading positions." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dossier,
});

function titleFor(bookId: string, storyId: number) {
  return bookId === "blue-skies"
    ? blueTitleOf(storyId)
    : (getStory(storyId)?.title ?? `File ${storyId}`);
}

function Dossier() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<Highlight[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [query, setQuery] = useState("");
  const [book, setBook] = useState<"all" | "blue-skies" | "spook">("all");
  const [collection, setCollection] = useState<"all" | "unsorted" | string>("all");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setCollections([]);
      return;
    }
    let alive = true;
    supabase
      .from("highlights")
      .select("id, book_id, story_id, page_number, quote, created_at, collection_id")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        if (alive) setItems((data as Highlight[]) ?? []);
      });
    listCollections()
      .then((c) => alive && setCollections(c))
      .catch((e) => toast.error(e instanceof Error ? e.message : "Could not load collections"));
    return () => {
      alive = false;
    };
  }, [user]);

  const remove = async (id: string) => {
    const { error } = await supabase.from("highlights").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setItems((prev) => prev.filter((h) => h.id !== id));
    toast.success("Removed");
  };

  const file = async (h: Highlight, value: string) => {
    try {
      let collectionId: string | null = null;
      if (value.startsWith("new:")) {
        const name = window.prompt("New collection name")?.trim();
        if (!name) return;
        const c = await ensureCollection(h.book_id as "spook" | "blue-skies", name);
        setCollections((prev) => (prev.some((p) => p.id === c.id) ? prev : [...prev, c]));
        collectionId = c.id;
      } else if (value !== "unsorted") {
        collectionId = value;
      }
      await moveHighlight(h.id, collectionId);
      setItems((prev) =>
        prev.map((p) => (p.id === h.id ? { ...p, collection_id: collectionId } : p)),
      );
      toast.success("Moved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not move highlight");
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((h) => {
      if (book !== "all" && h.book_id !== book) return false;
      if (collection === "unsorted" && h.collection_id) return false;
      if (collection !== "all" && collection !== "unsorted" && h.collection_id !== collection)
        return false;
      if (!q) return true;
      return (
        h.quote.toLowerCase().includes(q) ||
        titleFor(h.book_id, h.story_id).toLowerCase().includes(q)
      );
    });
  }, [items, query, book, collection]);

  const selectClass =
    "rounded-full border border-border bg-card px-3 py-2 font-body text-xs text-foreground";

  return (
    <div className="theme-blue-skies min-h-screen sky-wash petal-grain">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-body text-[11px] uppercase tracking-[0.3em] text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Library Hub
          </Link>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
            <Link
              to="/story/$storyId/page/$pageNumber"
              params={{ storyId: "1", pageNumber: "1" }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stamp/40 bg-stamp/10 text-stamp font-bold hover:bg-stamp hover:text-paper transition-all"
            >
              <FileText className="h-3 w-3" /> SPOOK Reader
            </Link>
            <Link
              to="/blue-skies/story/$storyId/page/$pageNumber"
              params={{ storyId: "101", pageNumber: "1" }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-primary/40 bg-primary/10 text-primary font-bold hover:bg-primary hover:text-primary-foreground transition-all"
            >
              <BookOpen className="h-3 w-3" /> Under Blue Skies
            </Link>
          </div>
        </div>

        <h1 className="mt-8 font-book text-4xl text-foreground">My Dossier</h1>
        <p className="mt-3 font-body text-sm text-muted-foreground">
          Every passage you've saved, from both books.
        </p>

        {!ready ? null : !user ? (
          <div className="mt-10 rounded-3xl border border-border bg-card/80 p-8 text-center book-shadow">
            <p className="font-body text-sm text-muted-foreground">
              Sign in to keep your highlights and reading place across devices.
            </p>
            <Link
              to="/auth"
              search={{ next: "" }}
              className="mt-6 inline-block rounded-full bg-primary px-6 py-3 font-body text-xs uppercase tracking-[0.2em] text-primary-foreground hover:opacity-90"
            >
              Sign in
            </Link>
          </div>
        ) : items.length === 0 ? (
          <p className="mt-10 font-body text-sm text-muted-foreground">
            Nothing saved yet — select any passage while reading and choose Save.
          </p>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <div className="relative min-w-52 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <label className="sr-only" htmlFor="dossier-search">
                  Search highlights
                </label>
                <input
                  id="dossier-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search passages and titles…"
                  className="w-full rounded-full border border-border bg-card py-2 pl-9 pr-3 font-body text-xs text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <label className="sr-only" htmlFor="dossier-book">
                Filter by book
              </label>
              <select
                id="dossier-book"
                value={book}
                onChange={(e) => setBook(e.target.value as typeof book)}
                className={selectClass}
              >
                <option value="all">All books</option>
                <option value="blue-skies">Under Blue Skies</option>
                <option value="spook">SPOOK</option>
              </select>
              <label className="sr-only" htmlFor="dossier-collection">
                Filter by collection
              </label>
              <select
                id="dossier-collection"
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                className={selectClass}
              >
                <option value="all">All collections</option>
                <option value="unsorted">Unsorted</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <p className="mt-4 font-body text-xs text-muted-foreground">
              {filtered.length} of {items.length} passages
            </p>

            <ul className="mt-6 space-y-4">
              {filtered.map((h) => (
                <li
                  key={h.id}
                  className="rounded-3xl border border-border bg-card/85 p-6 book-shadow"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-body text-[10px] uppercase tracking-[0.25em] text-primary">
                      {h.book_id === "blue-skies" ? "Under Blue Skies" : "SPOOK"}
                    </span>
                    <button
                      onClick={() => remove(h.id)}
                      aria-label="Remove highlight"
                      className="rounded-full p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-foreground"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <blockquote className="mt-4 font-book text-base leading-relaxed text-foreground">
                    “{h.quote}”
                  </blockquote>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-body text-xs text-muted-foreground">
                    {h.book_id === "blue-skies" ? (
                      <Link
                        to="/blue-skies/story/$storyId/page/$pageNumber"
                        params={{ storyId: String(h.story_id), pageNumber: String(h.page_number) }}
                        className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
                        title="Jump out of dossier to read this passage in Under Blue Skies"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        {titleFor(h.book_id, h.story_id)} · p.{h.page_number}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    ) : (
                      <Link
                        to="/story/$storyId/page/$pageNumber"
                        params={{ storyId: String(h.story_id), pageNumber: String(h.page_number) }}
                        className="inline-flex items-center gap-1.5 font-mono font-bold text-stamp hover:underline"
                        title="Jump out of dossier to open this SPOOK file"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {titleFor(h.book_id, h.story_id)} · p.{h.page_number}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    <span className="flex items-center gap-2">
                      <label className="sr-only" htmlFor={`file-${h.id}`}>
                        Collection for this passage
                      </label>
                      <select
                        id={`file-${h.id}`}
                        value={h.collection_id ?? "unsorted"}
                        onChange={(e) => void file(h, e.target.value)}
                        className={selectClass}
                      >
                        <option value="unsorted">Unsorted</option>
                        {collections
                          .filter((c) => c.book_id === h.book_id)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        <option value="new:">New collection…</option>
                      </select>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
