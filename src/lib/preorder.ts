import type { BookId } from "@/lib/books";

export interface Store {
  /** short label printed on buttons and cards */
  name: "Lulu" | "Selar" | string;
  url: string;
}

/**
 * Where each book can be bought. Lulu and Selar pre-order links for SPOOK & Under Blue Skies.
 */
export const BOOK_STORES: Record<BookId, Store[]> = {
  spook: [
    {
      name: "Lulu",
      url: "https://www.lulu.com/shop/blex-wakabi/spook/ebook/product-q6qgygn.html",
    },
    { name: "Selar", url: "https://selar.com/df1bf77381" },
  ],
  "blue-skies": [
    {
      name: "Lulu",
      url: "https://www.lulu.com/shop/blex-wakabi/under-blue-skies/ebook/product-yve4rv2.html",
    },
    { name: "Selar", url: "https://selar.com/2155181457" },
  ],
};

export function storeList(bookId: BookId): Store[] {
  return BOOK_STORES[bookId] ?? [];
}

export function getLuluStore(bookId: BookId): Store | undefined {
  return storeList(bookId).find((s) => s.name === "Lulu");
}

export function getSelarStore(bookId: BookId): Store | undefined {
  return storeList(bookId).find((s) => s.name === "Selar");
}

/** Quiet one-liner printed on the share card, e.g. "Pre-order on Lulu & Selar". */
export function storeLine(bookId: BookId): string {
  return "Pre-order on Lulu & Selar";
}

/** Caption tail appended to every social share with both Lulu and Selar. */
export function preorderTail(bookId: BookId, bookTitle: string): string {
  const lulu = getLuluStore(bookId);
  const selar = getSelarStore(bookId);
  return `\n\nPre-order "${bookTitle}" on Lulu & Selar:\n• Lulu: ${lulu?.url ?? ""}\n• Selar: ${selar?.url ?? ""}`;
}

/** First store link — used where a single URL is required (og share intents). */
export function preorderUrl(bookId: BookId): string {
  const first = storeList(bookId)[0];
  if (first) return first.url;
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}
