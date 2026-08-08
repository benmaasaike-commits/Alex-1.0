# Cleaner share cards + real store links

## What changes

**1. Real buy links per book**

Replace the empty placeholders with the live stores:

- SPOOK — Lulu (ebook) and Selar
- Under Blue Skies — Lulu (ebook) and Selar

Each book gets a small list of stores (name + URL) instead of one link, so more stores can be added later without touching the card.

**2. Cards get minimal, Spotify-lyric-card style**

Today the card prints the file label, kind badge, quote, story title, page number, wordmark, subtitle and a raw pre-order URL. That is too much. New layout, same per-book art direction (archival dark for SPOOK, blush paper for Under Blue Skies):

```text
   +---------------------------+
   |                           |
   |   "the selected line,     |
   |    a few lines only"      |
   |                           |
   |                           |
   |   SPOOK · Blex Wakabi     |
   |   lulu · selar            |
   +---------------------------+
```

Removed from the card: file/bureau label, kind badge, page number, subtitle line, raw URL. Kept: quote, book wordmark, author, and one quiet "available on" line. The Spotify soundtrack strip stays on the Canvas variant only.

**3. Selection is capped like Spotify lyrics**

A share card can only carry a short passage. Selecting more than roughly 300 characters (about 6 lines) still lets you copy and save the highlight, but the Card/Canvas buttons are disabled with a hint to pick a shorter passage. The preview also shows a live character count.

**4. Buy links move to the share panel**

Under the card preview, a compact row of store buttons (Lulu, Selar, and any future store) so a reader can be sent wherever they prefer. The caption appended to every social share lists both store links for that book rather than a single URL.

**5. UI polish on the share modal**

Tighter spacing, the Spotify anchor input collapsed behind a small "Add soundtrack" toggle instead of always-open, and the long explanatory paragraphs trimmed to short helper text. Store buttons, social buttons, and primary actions get consistent sizing.

## Technical notes

- `src/lib/preorder.ts`: change `PREORDER_LINKS` to `BOOK_STORES: Record<BookId, { name: string; url: string }[]>` with the four Lulu/Selar URLs; keep `preorderTail` building a multi-store caption tail; add `storeList(bookId)`.
- `src/components/reader/SelectionMenu.tsx`: trim the card JSX for both themes, add `MAX_SHARE_CHARS = 300` gating the Card/Canvas buttons, collapse the anchor form, add the store button row.
- `src/lib/canvas-render.functions.ts`: mirror the simplified layout in the SVG fallback so exported images match the preview (drop bureau line, page-of line, keep quote + wordmark + store line).
- No database or auth changes.
