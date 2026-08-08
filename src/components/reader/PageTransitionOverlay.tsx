import { useEffect, useState } from "react";
import { useReadingPrefs } from "@/lib/reading-prefs";

interface Props {
  triggerKey: string | number; // e.g. `${storyId}-${pageNumber}`
  book?: "spook" | "blue-skies";
}

export function PageTransitionOverlay({ triggerKey, book = "spook" }: Props) {
  const [animating, setAnimating] = useState(false);
  const { reduceMotion } = useReadingPrefs();

  useEffect(() => {
    if (reduceMotion) return;
    setAnimating(true);
    const t = setTimeout(() => setAnimating(false), 650);
    return () => clearTimeout(t);
  }, [triggerKey, reduceMotion]);

  if (!animating || reduceMotion) return null;

  const isBlue = book === "blue-skies";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden flex items-center justify-center"
    >
      {isBlue ? (
        /* Under Blue Skies: Tactile 3D Page Curl & Sky Wash Transition */
        <div className="relative w-full h-full animate-page-curl">
          {/* Shadow underneath folding page */}
          <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-black/20 via-black/5 to-transparent blur-md transform -skew-y-3 origin-top-left" />

          {/* Main curling sheet */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#6C8EA4] via-[#F3E8EE] to-[#E7A9C1] opacity-90 backdrop-blur-md shadow-2xl origin-left transform" />

          {/* Page edge highlight crease */}
          <div className="absolute inset-y-0 left-1/3 w-1 bg-white/60 blur-[1px]" />

          {/* Floating light petals */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-3">
            <span
              className="text-2xl animate-spin text-white/90"
              style={{ animationDuration: "1s" }}
            >
              🌸
            </span>
            <span className="font-book text-sm uppercase tracking-[0.3em] text-white font-bold drop-shadow-md">
              Turning Page...
            </span>
          </div>
        </div>
      ) : (
        /* SPOOK: Archival Ink Spill & Paper Curl Transition */
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Organic Ink Blot Expansion */}
          <div className="absolute w-[120vmax] h-[120vmax] rounded-full bg-[#1C1C1C] animate-ink-spill flex items-center justify-center">
            {/* Outer ink splatter droplets */}
            <svg
              viewBox="0 0 200 200"
              className="w-96 h-96 text-[#8B1E1E]/40 opacity-70 animate-pulse"
            >
              <circle cx="100" cy="100" r="80" fill="currentColor" />
              <circle cx="40" cy="50" r="15" fill="currentColor" />
              <circle cx="160" cy="140" r="22" fill="currentColor" />
              <circle cx="150" cy="40" r="12" fill="currentColor" />
              <circle cx="50" cy="160" r="18" fill="currentColor" />
            </svg>
          </div>

          {/* Paper Curl Sheet Overlay */}
          <div className="absolute inset-0 bg-[#E8E4DB]/80 mix-blend-overlay animate-document-slide" />

          {/* Bureau Stamp Text */}
          <div className="relative z-10 flex flex-col items-center gap-1">
            <div className="w-10 h-10 border-2 border-[#8B1E1E] rounded-full flex items-center justify-center text-[#8B1E1E] font-mono font-bold text-xs animate-bounce">
              FILE
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#E8E4DB] font-bold drop-shadow-sm">
              Indexing Manuscript...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
