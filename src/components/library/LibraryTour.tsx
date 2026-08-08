import { useEffect, useState } from "react";
import { X, ChevronRight, BookOpen, Bookmark, CloudCheck, Library } from "lucide-react";

const KEY = "library:tour:v1";

const SLIDES = [
  {
    icon: Library,
    title: "Two books, one shelf",
    body: "Under Blue Skies is a collection of love stories. SPOOK is a horror archive of found documents. Pick either — they each keep their own look and feel.",
  },
  {
    icon: BookOpen,
    title: "Read a page at a time",
    body: "Every piece is split into short pages. Use the arrows at the bottom, or your ← and → keys. Reaching the last page carries you into the next piece.",
  },
  {
    icon: Bookmark,
    title: "Keep the lines you love",
    body: "Select any passage to copy it, save it, or turn it into a shareable card. Everything you save lands in My Dossier.",
  },
  {
    icon: CloudCheck,
    title: "Sign in to sync",
    body: "Signing in keeps your place and your saved lines with you across phone, tablet, and laptop. Reading without an account works too — it just stays on this device.",
  },
];

export function LibraryTour() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setOpen(true);
    } catch {
      /* ignore */
    }
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  if (!open) return null;
  const slide = SLIDES[i]!;
  const Icon = slide.icon;
  const last = i === SLIDES.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm px-4 py-6 animate-soft-in">
      <div className="theme-blue-skies relative w-full max-w-md rounded-3xl sky-wash petal-grain book-shadow border border-border p-7 animate-petal-rise">
        <button
          onClick={dismiss}
          aria-label="Skip tour"
          className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-primary book-shadow">
          <Icon className="h-6 w-6" />
        </div>

        <div className="mt-5 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          Welcome · {i + 1} of {SLIDES.length}
        </div>
        <h2 className="mt-2 font-book text-2xl leading-snug text-foreground">{slide.title}</h2>
        <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">{slide.body}</p>

        <div className="mt-7 flex items-center justify-between">
          <div className="flex gap-1.5">
            {SLIDES.map((s, k) => (
              <button
                key={s.title}
                aria-label={`Go to slide ${k + 1}`}
                onClick={() => setI(k)}
                className={`h-1.5 rounded-full transition-all ${
                  k === i ? "w-6 bg-primary" : "w-1.5 bg-primary/25"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {!last && (
              <button
                onClick={dismiss}
                className="rounded-full px-3 py-2 font-body text-xs text-muted-foreground hover:text-foreground"
              >
                Skip
              </button>
            )}
            <button
              onClick={() => (last ? dismiss() : setI(i + 1))}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 font-body text-xs uppercase tracking-[0.18em] text-primary-foreground hover:opacity-90"
            >
              {last ? "Start reading" : "Next"}
              {!last && <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function replayTour() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.location.reload();
}
