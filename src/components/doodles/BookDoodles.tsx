import { useState } from "react";
import type { BookId } from "@/lib/books";
import { useReadingPrefs } from "@/lib/reading-prefs";

interface Doodle {
  id: string;
  tip: string;
  /** animation utility class (defined in styles.css) */
  motion: string;
  svg: React.ReactNode;
}

const stroke = {
  fill: "none",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const BLUE_DOODLES: Doodle[] = [
  {
    id: "petal",
    tip: "Select any passage while reading to save it.",
    motion: "doodle-drift",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M20 6c6 5 8 10 5 14s-9 3-11-1 0-9 6-13z" stroke="currentColor" {...stroke} />
        <path d="M20 20c-6 4-9 9-7 13" stroke="currentColor" {...stroke} />
      </svg>
    ),
  },
  {
    id: "plane",
    tip: "Your page follows you to every device.",
    motion: "doodle-glide",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M4 20 36 6l-9 28-7-11z" stroke="currentColor" {...stroke} />
        <path d="M20 23 36 6" stroke="currentColor" {...stroke} />
      </svg>
    ),
  },
  {
    id: "letter",
    tip: "File favourite lines into named collections.",
    motion: "doodle-sway",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <rect x="5" y="10" width="30" height="21" rx="3" stroke="currentColor" {...stroke} />
        <path d="M5 13l15 10 15-10" stroke="currentColor" {...stroke} />
      </svg>
    ),
  },
  {
    id: "dog",
    tip: "Adjust text size and spacing with the Aa control.",
    motion: "doodle-trot",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M8 24h16l4-6 4 3v9" stroke="currentColor" {...stroke} />
        <path d="M10 24v7M20 24v7M28 30v3" stroke="currentColor" {...stroke} />
        <path d="M28 18l-3-5 5 2" stroke="currentColor" {...stroke} />
        <path d="M8 24l-4-4 3-4" stroke="currentColor" {...stroke} />
      </svg>
    ),
  },
];

const SPOOK_DOODLES: Doodle[] = [
  {
    id: "lamp",
    tip: "Highlight a line — it lands in your dossier.",
    motion: "doodle-flicker",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M12 30h16M20 30V18" stroke="currentColor" {...stroke} />
        <path d="M11 18h18l-4-8h-10z" stroke="currentColor" {...stroke} />
      </svg>
    ),
  },
  {
    id: "stamp",
    tip: "Every page you open is filed as progress.",
    motion: "doodle-thud",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <rect x="7" y="24" width="26" height="7" rx="1.5" stroke="currentColor" {...stroke} />
        <path d="M14 24v-6h12v6M20 18V9" stroke="currentColor" {...stroke} />
      </svg>
    ),
  },
  {
    id: "clip",
    tip: "Group passages into collections like Favorites.",
    motion: "doodle-sway",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path
          d="M26 12v14a6 6 0 0 1-12 0V14a4 4 0 0 1 8 0v12a2 2 0 0 1-4 0V15"
          stroke="currentColor"
          {...stroke}
        />
      </svg>
    ),
  },
  {
    id: "moth",
    tip: "Reduced motion and larger type live under Aa.",
    motion: "doodle-flit",
    svg: (
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <path d="M20 12v16" stroke="currentColor" {...stroke} />
        <path d="M20 14C12 8 5 12 7 20s10 8 13 2" stroke="currentColor" {...stroke} />
        <path d="M20 14c8-6 15-2 13 6s-10 8-13 2" stroke="currentColor" {...stroke} />
      </svg>
    ),
  },
];

/**
 * Themed hand-drawn doodles that animate softly and reveal a feature tip on
 * hover/focus. Decorative art is hidden from assistive tech; the tips remain
 * readable text.
 */
export function BookDoodles({ bookId, className = "" }: { bookId: BookId; className?: string }) {
  const { reduceMotion } = useReadingPrefs();
  const doodles = bookId === "blue-skies" ? BLUE_DOODLES : SPOOK_DOODLES;
  const [active, setActive] = useState<string | null>(null);
  const tip = doodles.find((d) => d.id === active)?.tip;
  const blue = bookId === "blue-skies";

  return (
    <div className={className}>
      <ul className="flex items-center gap-1.5">
        {doodles.map((d, i) => (
          <li key={d.id}>
            <button
              type="button"
              onMouseEnter={() => setActive(d.id)}
              onMouseLeave={() => setActive((a) => (a === d.id ? null : a))}
              onFocus={() => setActive(d.id)}
              onBlur={() => setActive((a) => (a === d.id ? null : a))}
              onClick={() => setActive((a) => (a === d.id ? null : d.id))}
              aria-label={d.tip}
              className={`flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors ${
                blue
                  ? "text-primary/70 hover:bg-primary/10 hover:text-primary"
                  : "text-[oklch(0.65_0.13_27)]/70 hover:bg-[oklch(0.9_0.012_80)]/10 hover:text-[oklch(0.72_0.15_27)]"
              }`}
            >
              <span
                className={reduceMotion ? "" : d.motion}
                style={reduceMotion ? undefined : { animationDelay: `${i * 0.45}s` }}
              >
                {d.svg}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p
        aria-live="polite"
        className={`mt-2 min-h-8 font-body text-[11px] leading-relaxed ${
          blue ? "text-muted-foreground" : "text-[oklch(0.9_0.012_80)]/60"
        }`}
      >
        {tip ??
          (blue
            ? "Hover a doodle to learn what the library can do."
            : "Hover a mark to learn what the archive can do.")}
      </p>
    </div>
  );
}
