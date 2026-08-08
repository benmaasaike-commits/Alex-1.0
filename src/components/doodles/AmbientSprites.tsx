import type { BookId } from "@/lib/books";
import { useReadingPrefs } from "@/lib/reading-prefs";

/**
 * Ambient hand-drawn creatures that drift across a page — soot sprites and a
 * moth for SPOOK, petals and a small bird for Under Blue Skies.
 * Decorative only: hidden from assistive tech and frozen under reduced motion.
 */
export function AmbientSprites({ book }: { book: BookId }) {
  const { reduceMotion, prefs } = useReadingPrefs();
  const animated = !reduceMotion && prefs.bgAnimation !== false;

  return (
    <>
      {/* Ambient background aura glow layer */}
      <div className="ambient-bg-layer" aria-hidden="true">
        {book === "spook" ? (
          <div
            className={`absolute -top-32 -left-32 w-96 h-96 rounded-full pointer-events-none opacity-40 blur-3xl ${
              animated ? "animate-aurora" : ""
            }`}
            style={{
              background: "radial-gradient(circle, oklch(0.35 0.12 30 / 0.4) 0%, transparent 70%)",
            }}
          />
        ) : (
          <div
            className={`absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full pointer-events-none opacity-50 blur-3xl ${
              animated ? "animate-aurora" : ""
            }`}
            style={{
              background:
                "radial-gradient(circle, oklch(0.88 0.08 340 / 0.6) 0%, oklch(0.82 0.09 290 / 0.3) 50%, transparent 75%)",
            }}
          />
        )}
      </div>

      {/* Floating creature sprites */}
      {animated && (
        <div className="sprite-layer" aria-hidden="true">
          {book === "spook" ? <SpookSprites /> : <BlueSprites />}
        </div>
      )}
    </>
  );
}

function Soot({ delay, top, scale }: { delay: number; top: string; scale: number }) {
  return (
    <span
      className="sprite sprite-float"
      style={{ top, animationDelay: `${delay}s`, transform: `scale(${scale})` }}
    >
      <svg viewBox="0 0 40 40" className="h-8 w-8 text-[oklch(0.18_0_0)]">
        {/* Shadow Wisp Base */}
        <path
          d="M20 6c-8 0-14 6-14 14 0 6 4 10 7 14 3-2 5-6 7-6s4 4 7 6c3-4 7-8 7-14 0-8-6-14-14-14z"
          fill="currentColor"
          opacity="0.9"
        />
        {/* Eerie Tendrils */}
        <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.7">
          <path d="M12 8l-4-4M28 8l4-4M8 20H4M32 20h-4M10 28l-3 4M30 28l3 4" />
        </g>
        {/* Glowing Crimson Eyes */}
        <circle cx="15.5" cy="18" r="2.2" fill="oklch(0.52 0.2 27)" />
        <circle cx="24.5" cy="18" r="2.2" fill="oklch(0.52 0.2 27)" />
        <circle cx="15.8" cy="18" r="0.9" fill="oklch(0.98 0 0)" />
        <circle cx="24.2" cy="18" r="0.9" fill="oklch(0.98 0 0)" />
      </svg>
    </span>
  );
}

function SpookSprites() {
  return (
    <>
      <Soot delay={0} top="18%" scale={1} />
      <Soot delay={7} top="52%" scale={0.75} />
      <Soot delay={13} top="76%" scale={1.15} />
      <span className="sprite sprite-flutter" style={{ top: "34%", animationDelay: "4s" }}>
        <svg viewBox="0 0 40 40" className="h-7 w-7 text-[oklch(0.55_0.04_60)]">
          <path
            d="M20 22c-5-9-14-11-15-6s6 10 15 6zm0 0c5-9 14-11 15-6s-6 10-15 6z"
            fill="currentColor"
            opacity="0.75"
          />
          <path d="M20 20v9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
    </>
  );
}

function BlueSprites() {
  return (
    <>
      {[
        { top: "14%", delay: 0, hue: "text-[oklch(0.82_0.07_20)]" },
        { top: "44%", delay: 6, hue: "text-[oklch(0.84_0.06_330)]" },
        { top: "70%", delay: 11, hue: "text-[oklch(0.86_0.05_60)]" },
      ].map((p, i) => (
        <span
          key={i}
          className="sprite sprite-petal"
          style={{ top: p.top, animationDelay: `${p.delay}s` }}
        >
          <svg viewBox="0 0 40 40" className={`h-6 w-6 ${p.hue}`}>
            <path d="M20 6c7 6 9 12 5 16s-10 3-12-2 0-9 7-14z" fill="currentColor" opacity="0.85" />
          </svg>
        </span>
      ))}
      <span className="sprite sprite-glide" style={{ top: "26%", animationDelay: "3s" }}>
        <svg viewBox="0 0 44 40" className="h-7 w-7 text-[oklch(0.62_0.1_250)]">
          <path
            d="M6 24c6-8 14-10 20-7 3-6 9-6 12-2-2 1-3 3-3 5 0 6-7 12-15 12-8 0-14-4-14-8z"
            fill="currentColor"
            opacity="0.8"
          />
          <circle cx="33" cy="18" r="1.2" fill="oklch(0.98 0 0)" />
        </svg>
      </span>
    </>
  );
}
