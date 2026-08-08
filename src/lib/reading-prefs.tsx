import { useEffect, useState, type CSSProperties } from "react";
import { Type, X } from "lucide-react";

export type ReadingThemeId = "bureau" | "blue-skies" | "sepia" | "obsidian";

export interface ReadingPrefs {
  /** 0..4 → S, M, L, XL, XXL */
  fontStep: number;
  /** cozy | normal | airy */
  leading: "cozy" | "normal" | "airy";
  /** null = follow the operating system */
  reducedMotion: boolean | null;
  /** toggle subtle ambient background animations */
  bgAnimation: boolean;
  /** active reading theme ID */
  themeId: ReadingThemeId;
  /** blur or hide reader content when browser tab loses focus */
  blurOnTabSwitch: boolean;
}

const STORAGE_KEY = "reader:prefs";

export const DEFAULT_PREFS: ReadingPrefs = {
  fontStep: 1,
  leading: "normal",
  reducedMotion: null,
  bgAnimation: true,
  themeId: "bureau",
  blurOnTabSwitch: true,
};

export interface ThemeSwatch {
  id: ReadingThemeId;
  name: string;
  bookLabel: string;
  colors: [string, string, string]; // bg, text, accent
}

export const THEME_SWATCHES: ThemeSwatch[] = [
  {
    id: "bureau",
    name: "Bureau Archival",
    bookLabel: "SPOOK",
    colors: ["#1C1C1C", "#E8E4DB", "#8B1E1E"],
  },
  {
    id: "blue-skies",
    name: "Under Blue Skies",
    bookLabel: "Blue Skies",
    colors: ["#6C8EA4", "#F3E8EE", "#E7A9C1"],
  },
  {
    id: "sepia",
    name: "Serene Sepia",
    bookLabel: "Sepia Parchment",
    colors: ["#F4EFEA", "#3E2723", "#C62828"],
  },
  {
    id: "obsidian",
    name: "Obsidian Gold",
    bookLabel: "Night Edition",
    colors: ["#0F0F11", "#D4AF37", "#252530"],
  },
];

const FONT_SCALES = [0.9, 1, 1.12, 1.28, 1.45];
const LEADING_SCALES = { cozy: 1.55, normal: 1.8, airy: 2.1 } as const;
export const FONT_LABELS = ["S", "M", "L", "XL", "XXL"];

let current: ReadingPrefs = DEFAULT_PREFS;
let hydrated = false;
const listeners = new Set<(p: ReadingPrefs) => void>();

function read(): ReadingPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<ReadingPrefs>) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function setReadingPrefs(patch: Partial<ReadingPrefs>) {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l(current));
}

function systemReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Subscribe to reading preferences. SSR-safe: defaults until hydrated. */
export function useReadingPrefs() {
  const [prefs, setPrefs] = useState<ReadingPrefs>(current);
  const [systemRM, setSystemRM] = useState(false);

  useEffect(() => {
    if (!hydrated) {
      current = read();
      hydrated = true;
    }
    setPrefs(current);
    setSystemRM(systemReducedMotion());

    const listener = (p: ReadingPrefs) => setPrefs(p);
    listeners.add(listener);

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMq = () => setSystemRM(systemReducedMotion());
    mq?.addEventListener("change", onMq);

    return () => {
      listeners.delete(listener);
      mq?.removeEventListener("change", onMq);
    };
  }, []);

  const reduceMotion = prefs.reducedMotion ?? systemRM;

  const style: CSSProperties = {
    ["--reader-font-scale" as string]: String(FONT_SCALES[prefs.fontStep] ?? 1),
    ["--reader-leading" as string]: String(LEADING_SCALES[prefs.leading]),
  };

  return { prefs, setPrefs: setReadingPrefs, reduceMotion, style, systemRM };
}

/** "Aa" control for reader top bars. */
export function ReadingPrefsButton({ theme = "archive" }: { theme?: "archive" | "blue" }) {
  const [open, setOpen] = useState(false);
  const { prefs, setPrefs, reduceMotion, systemRM } = useReadingPrefs();
  const blue = theme === "blue";

  const triggerClass = blue
    ? "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-body text-xs text-muted-foreground hover:bg-primary/10 hover:text-foreground"
    : "inline-flex items-center gap-1.5 px-2 py-1 text-[10px] uppercase tracking-widest text-muted-foreground hover:text-stamp";

  const panelClass = blue
    ? "absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-border bg-card p-4 book-shadow"
    : "absolute right-0 z-50 mt-2 w-72 border border-foreground/25 bg-paper p-4 shadow-2xl";

  const optionClass = (active: boolean) =>
    blue
      ? `flex-1 rounded-full px-2 py-1.5 font-body text-[11px] ${
          active
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-primary/10"
        }`
      : `flex-1 px-2 py-1.5 font-mono text-[10px] uppercase tracking-widest border ${
          active
            ? "border-stamp bg-stamp text-paper"
            : "border-foreground/25 text-foreground/70 hover:border-stamp hover:text-stamp"
        }`;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Reading options: text size, line spacing, motion"
        aria-expanded={open}
        className={triggerClass}
      >
        <Type className="h-3.5 w-3.5" /> Aa
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className={panelClass} role="dialog" aria-label="Reading options">
            <div className="flex items-center justify-between">
              <div
                className={
                  blue
                    ? "font-body text-[10px] uppercase tracking-[0.3em] text-primary"
                    : "font-mono text-[10px] uppercase tracking-[0.3em] text-stamp"
                }
              >
                Reading options
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close reading options"
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Reading Theme Color Swatches */}
            <fieldset className="mt-4">
              <legend className="font-body text-xs text-muted-foreground flex items-center justify-between">
                <span>Reading Theme</span>
                <span className="text-[10px] font-mono opacity-75">Click swatch to preview</span>
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {THEME_SWATCHES.map((swatch) => {
                  const active = prefs.themeId === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setPrefs({ themeId: swatch.id })}
                      aria-pressed={active}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all ${
                        active
                          ? "border-stamp bg-stamp/15 shadow-sm font-bold text-foreground"
                          : "border-border/60 hover:border-foreground/40 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {/* Color Swatch Circle Trio */}
                      <div className="flex items-center -space-x-1">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-xs"
                          style={{ backgroundColor: swatch.colors[0] }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-xs"
                          style={{ backgroundColor: swatch.colors[1] }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-xs"
                          style={{ backgroundColor: swatch.colors[2] }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] leading-tight truncate">
                          {swatch.name}
                        </div>
                        <div className="text-[9px] text-muted-foreground truncate">
                          {swatch.bookLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-4">
              <legend className="font-body text-xs text-muted-foreground">Text size</legend>
              <div className="mt-2 flex gap-1.5">
                {FONT_LABELS.map((label, i) => (
                  <button
                    key={label}
                    onClick={() => setPrefs({ fontStep: i })}
                    aria-pressed={prefs.fontStep === i}
                    className={optionClass(prefs.fontStep === i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-4">
              <legend className="font-body text-xs text-muted-foreground">Line spacing</legend>
              <div className="mt-2 flex gap-1.5">
                {(["cozy", "normal", "airy"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setPrefs({ leading: l })}
                    aria-pressed={prefs.leading === l}
                    className={optionClass(prefs.leading === l)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-4">
              <legend className="font-body text-xs text-muted-foreground">
                Background Animation
              </legend>
              <div className="mt-2 flex gap-1.5">
                <button
                  onClick={() => setPrefs({ bgAnimation: true })}
                  aria-pressed={prefs.bgAnimation}
                  className={optionClass(prefs.bgAnimation)}
                >
                  Enabled
                </button>
                <button
                  onClick={() => setPrefs({ bgAnimation: false })}
                  aria-pressed={!prefs.bgAnimation}
                  className={optionClass(!prefs.bgAnimation)}
                >
                  Disabled
                </button>
              </div>
              <p className="mt-1 font-body text-[10px] text-muted-foreground">
                {prefs.bgAnimation
                  ? "Subtle ambient aura & floating particles enabled."
                  : "Background is static & still."}
              </p>
            </fieldset>

            <fieldset className="mt-4">
              <legend className="font-body text-xs text-muted-foreground">
                Tab Focus Blur Protection
              </legend>
              <div className="mt-2 flex gap-1.5">
                <button
                  onClick={() => setPrefs({ blurOnTabSwitch: true })}
                  aria-pressed={prefs.blurOnTabSwitch}
                  className={optionClass(prefs.blurOnTabSwitch)}
                >
                  Enabled
                </button>
                <button
                  onClick={() => setPrefs({ blurOnTabSwitch: false })}
                  aria-pressed={!prefs.blurOnTabSwitch}
                  className={optionClass(!prefs.blurOnTabSwitch)}
                >
                  Disabled
                </button>
              </div>
              <p className="mt-1 font-body text-[10px] text-muted-foreground">
                {prefs.blurOnTabSwitch
                  ? "Manuscript content is obscured when tab loses focus."
                  : "Content remains visible when switching browser tabs."}
              </p>
            </fieldset>

            <fieldset className="mt-4">
              <legend className="font-body text-xs text-muted-foreground">Motion</legend>
              <div className="mt-2 flex gap-1.5">
                <button
                  onClick={() => setPrefs({ reducedMotion: null })}
                  aria-pressed={prefs.reducedMotion === null}
                  className={optionClass(prefs.reducedMotion === null)}
                >
                  System
                </button>
                <button
                  onClick={() => setPrefs({ reducedMotion: false })}
                  aria-pressed={prefs.reducedMotion === false}
                  className={optionClass(prefs.reducedMotion === false)}
                >
                  Full
                </button>
                <button
                  onClick={() => setPrefs({ reducedMotion: true })}
                  aria-pressed={prefs.reducedMotion === true}
                  className={optionClass(prefs.reducedMotion === true)}
                >
                  Reduced
                </button>
              </div>
              <p className="mt-2 font-body text-[11px] leading-relaxed text-muted-foreground">
                {reduceMotion
                  ? "Animations are paused while reading."
                  : "Page transitions and doodles animate."}
                {prefs.reducedMotion === null && systemRM
                  ? " Your device asks for reduced motion."
                  : ""}
              </p>
            </fieldset>

            <p className="mt-4 font-body text-[11px] leading-relaxed text-muted-foreground">
              These settings apply to every page of both books on this device.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
