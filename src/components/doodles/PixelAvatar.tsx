import { useEffect, useState, useCallback } from "react";
import { Heart, X, Smile, Ghost, Skull } from "lucide-react";
import { useReadingPrefs } from "@/lib/reading-prefs";

interface FloatingParticle {
  id: number;
  x: number; // offset px
  emoji: string;
  size: number;
  rotation: number;
}

interface Props {
  book?: "spook" | "blue-skies";
}

const BLUE_MESSAGES = [
  "You're doing amazing! Mwah! 💖",
  "Sending page-turn kisses! 💋",
  "Chapter loved! So proud of you! ✨",
  "Keep reading, darling! 💕",
  "Archival perfection! 💋✨",
];

const SPOOK_MESSAGES = [
  "IT WATCHES FROM THE REDACTED LINES... 👁️",
  "DO NOT READ THE CLASSIFIED LINES ALOUD... 🩸",
  "FILE #54 ACTIVE. SOMETHING MOVED BEHIND YOU... 👻",
  "CLEARANCE DENIED. THE ARCHIVE REMEMBERS... 💀",
  "SUBJECT MONITORED. DO NOT LOOK BACK... 👁️",
  "A COLD DRAFT SWEEPS THROUGH THE FILE... 🌫️",
];

export function PixelAvatar({ book = "spook" }: Props) {
  const { reduceMotion } = useReadingPrefs();
  const [isNearBottom, setIsNearBottom] = useState(false);
  const [isTriggered, setIsTriggered] = useState(false);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [speech, setSpeech] = useState<string | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [mouthState, setMouthState] = useState<"smile" | "open" | "kiss" | "scary">("smile");

  const isBlue = book === "blue-skies";

  const triggerAction = useCallback(
    (userClicked = true) => {
      setIsTriggered(true);
      setMouthState(isBlue ? "kiss" : "scary");

      // Random message based on book
      const msgList = isBlue ? BLUE_MESSAGES : SPOOK_MESSAGES;
      const randomMsg = msgList[Math.floor(Math.random() * msgList.length)];
      setSpeech(randomMsg);

      // Spawn floating particles
      const emojiList = isBlue
        ? ["💖", "💕", "💋", "✨", "🌸"]
        : ["💀", "👁️", "🩸", "█", "👻", "🦇", "🔥"];

      const newParticles: FloatingParticle[] = Array.from({ length: 6 }).map((_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * 120,
        emoji: emojiList[Math.floor(Math.random() * emojiList.length)],
        size: Math.floor(Math.random() * 12) + 16,
        rotation: Math.floor(Math.random() * 40) - 20,
      }));

      setParticles((prev) => [...prev, ...newParticles]);

      // Cleanup after animation
      setTimeout(() => {
        setIsTriggered(false);
        setMouthState("smile");
      }, 2000);

      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
      }, 2600);

      // Hide speech bubble
      if (userClicked) {
        setTimeout(() => setSpeech(null), 3800);
      }
    },
    [isBlue],
  );

  // Track scroll position to auto pop-up near bottom of page
  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY + window.innerHeight;
      if (scrollHeight - scrollTop < 350) {
        if (!isNearBottom) {
          setIsNearBottom(true);
          triggerAction(false);
        }
      } else {
        setIsNearBottom(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isNearBottom, triggerAction]);

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        title={isBlue ? "Show pixel mascot" : "Summon bureau spectre"}
        className={`fixed bottom-4 right-4 z-30 p-2 rounded-full border shadow-xl font-mono text-xs hover:scale-110 transition-transform flex items-center gap-1 ${
          isBlue
            ? "bg-[#E7A9C1] text-[#2D212A] border-[#6C8EA4]"
            : "bg-[#0f0f0f] text-[#e8e4db] border-[#8b1e1e]"
        }`}
      >
        {isBlue ? <Smile className="h-4 w-4" /> : <Ghost className="h-4 w-4 text-[#e63946]" />}
        <span className="text-[10px] font-bold">{isBlue ? "Mascot" : "Spectre"}</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end pointer-events-none select-none">
      {/* Speech Bubble */}
      {speech && (
        <div
          className={`pointer-events-auto mb-2 max-w-[210px] p-2.5 rounded-2xl shadow-2xl font-mono text-[11px] leading-tight border transition-all animate-bounce ${
            isBlue
              ? "bg-[#F3E8EE] text-[#2D212A] border-[#E7A9C1]"
              : "bg-[#0a0a0a] text-[#f2ece1] border-[#8b1e1e] shadow-[0_0_20px_rgba(139,30,30,0.5)]"
          }`}
          style={{ animationDuration: isBlue ? "2s" : "1.2s" }}
        >
          <div className="flex items-center justify-between gap-1">
            <span className={isBlue ? "" : "font-bold tracking-tight text-[#ff3344]"}>
              {speech}
            </span>
            <button
              onClick={() => setSpeech(null)}
              className="text-xs opacity-60 hover:opacity-100 shrink-0"
            >
              ×
            </button>
          </div>
          {/* Arrow */}
          <div
            className={`w-2.5 h-2.5 rotate-45 border-r border-b ml-auto -mb-4 mt-1 mr-4 ${
              isBlue ? "bg-[#F3E8EE] border-[#E7A9C1]" : "bg-[#0a0a0a] border-[#8b1e1e]"
            }`}
          />
        </div>
      )}

      {/* Floating Particles Container */}
      <div className="relative w-full h-0 pointer-events-none">
        {particles.map((p) => (
          <div
            key={p.id}
            className={`absolute bottom-12 right-6 font-bold drop-shadow-md ${
              isBlue ? "animate-kiss-float" : "animate-spooky-rise"
            }`}
            style={{
              transform: `translateX(${p.x}px) rotate(${p.rotation}deg)`,
              fontSize: `${p.size}px`,
            }}
          >
            {p.emoji}
          </div>
        ))}
      </div>

      {/* Pixel Avatar Body Button */}
      <div className="relative pointer-events-auto group">
        <div
          role="button"
          tabIndex={0}
          onClick={() => triggerAction(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              triggerAction(true);
            }
          }}
          title={isBlue ? "Click to blow kisses!" : "Click to interact with the Bureau Spectre"}
          className={`relative p-3 rounded-2xl border-2 transition-all duration-300 shadow-2xl cursor-pointer select-none ${
            isTriggered ? "scale-110 -translate-y-1" : "hover:scale-105 hover:-translate-y-0.5"
          } ${
            isBlue
              ? "bg-gradient-to-b from-[#F3E8EE] to-[#E7A9C1] border-[#6C8EA4] text-[#2D212A]"
              : "bg-gradient-to-b from-[#181818] to-[#0a0a0a] border-[#8b1e1e] text-[#e8e4db] shadow-[0_0_15px_rgba(139,30,30,0.4)]"
          }`}
        >
          {/* Minimize X */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMinimized(true);
            }}
            title="Minimize avatar"
            className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-black/80 text-white flex items-center justify-center text-[9px] opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="h-2.5 w-2.5" />
          </button>

          {/* SVG Pixel Avatar Art */}
          <div className="relative w-12 h-12 flex items-center justify-center">
            {isBlue ? (
              /* Blue Skies Romantic Pixel Cat Mascot */
              <svg
                viewBox="0 0 32 32"
                className={`w-12 h-12 ${reduceMotion ? "" : "animate-pixel-bob"}`}
                style={{ shapeRendering: "crispEdges" }}
              >
                {/* Pixel Cat Ears */}
                <path d="M6 6h4v4H6zM22 6h4v4h-4zM8 4h2v2H8zM22 4h2v2h-2z" fill="currentColor" />
                <rect
                  x="4"
                  y="8"
                  width="24"
                  height="18"
                  rx="2"
                  fill="currentColor"
                  opacity="0.15"
                />
                <rect x="6" y="10" width="20" height="14" fill="currentColor" opacity="0.9" />

                {/* Rosy Pixel Cheeks */}
                <rect x="7" y="17" width="3" height="2" fill="#E7A9C1" />
                <rect x="22" y="17" width="3" height="2" fill="#E7A9C1" />

                {/* Eyes */}
                {isTriggered ? (
                  <>
                    <path d="M9 13h4v2H9z" fill="#000" />
                    <path d="M19 13l2-2 2 2" stroke="#000" strokeWidth="1.5" fill="none" />
                  </>
                ) : (
                  <>
                    <rect x="9" y="13" width="3" height="3" fill="#000" />
                    <rect x="10" y="13" width="1" height="1" fill="#FFF" />
                    <rect x="20" y="13" width="3" height="3" fill="#000" />
                    <rect x="21" y="13" width="1" height="1" fill="#FFF" />
                  </>
                )}

                {/* Mouth */}
                {mouthState === "kiss" && <path d="M14 18h4v2h-2v-1h-2z" fill="#8B1E1E" />}
                {mouthState === "open" && (
                  <rect x="13" y="18" width="6" height="3" fill="#8B1E1E" />
                )}
                {mouthState === "smile" && <path d="M13 18h6v1h-6zM14 19h4v1h-4z" fill="#000" />}

                {/* Pixel Hands */}
                <rect x="4" y="22" width="4" height="4" fill="currentColor" />
                <rect x="24" y="22" width="4" height="4" fill="currentColor" />
                <path d="M14 22h2v2h-2zM16 22h2v2h-2zM15 24h2v2h-2z" fill="#8B1E1E" />
              </svg>
            ) : (
              /* SPOOK Scary Shadow Spectre / Bureau Phantom */
              <svg
                viewBox="0 0 32 32"
                className={`w-12 h-12 ${reduceMotion ? "" : "animate-spooky-float"}`}
                style={{ shapeRendering: "crispEdges" }}
              >
                {/* Phantom Hood / Horns Silhouette */}
                <path d="M10 2h12v3H10zM8 5h16v4H8zM6 9h20v6H6z" fill="#050505" />
                <path d="M4 15h24v13H4z" fill="#0a0a0a" />

                {/* Inner Shadow Face Void */}
                <rect x="7" y="10" width="18" height="12" fill="#000" />

                {/* Glowing Blood-Red Eyes */}
                {isTriggered ? (
                  /* Aggressive Glowing Red Eyes when triggered */
                  <>
                    <rect x="8" y="12" width="5" height="3" fill="#FF0033" />
                    <rect x="9" y="13" width="2" height="1" fill="#FFFFFF" />
                    <rect x="19" y="12" width="5" height="3" fill="#FF0033" />
                    <rect x="20" y="13" width="2" height="1" fill="#FFFFFF" />
                    {/* Spectral Aura */}
                    <rect x="7" y="11" width="7" height="5" fill="#8B1E1E" opacity="0.3" />
                    <rect x="18" y="11" width="7" height="5" fill="#8B1E1E" opacity="0.3" />
                  </>
                ) : (
                  /* Piercing Red Glint Eyes */
                  <>
                    <rect x="9" y="13" width="4" height="2" fill="#E63946" />
                    <rect x="10" y="13" width="1" height="1" fill="#FFFFFF" />
                    <rect x="19" y="13" width="4" height="2" fill="#E63946" />
                    <rect x="20" y="13" width="1" height="1" fill="#FFFFFF" />
                  </>
                )}

                {/* Scary Skeletal/Ghost Mouth */}
                {mouthState === "scary" || isTriggered ? (
                  /* Wide Screaming Void Mouth */
                  <path
                    d="M12 18h8v6h-8zM14 18v6M16 18v6M18 18v6"
                    fill="#8B1E1E"
                    stroke="#FF0033"
                    strokeWidth="0.5"
                  />
                ) : (
                  /* Stitched / Redacted Mouth */
                  <path
                    d="M11 19h10v2h-10zM12 18v4M15 18v4M18 18v4M20 18v4"
                    fill="#1c1c1c"
                    stroke="#8B1E1E"
                    strokeWidth="0.5"
                  />
                )}

                {/* Wispy Spectral Hands / Claws */}
                <path d="M3 24h3v5H3zM26 24h3v5h-3z" fill="#8B1E1E" opacity="0.8" />
                <path d="M2 26h2v2H2zM28 26h2v2h-2z" fill="#FF0033" />
              </svg>
            )}
          </div>

          {/* Click Prompt Label */}
          <div className="mt-1 text-center font-mono text-[9px] font-bold uppercase tracking-wider text-muted-foreground group-hover:text-foreground">
            {isBlue
              ? isTriggered
                ? "Mwah! 💖"
                : "Blow Kiss"
              : isTriggered
                ? "Watching... 👁️"
                : "Spectre 💀"}
          </div>
        </div>
      </div>
    </div>
  );
}
