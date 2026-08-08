import { useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw, Maximize2 } from "lucide-react";

interface Props {
  src: string;
  alt: string;
  /** Optional longer description read to screen readers when opened. */
  caption?: string;
  /** Intrinsic ratio for the placeholder container to prevent CLS. */
  ratio?: number; // width / height
  className?: string;
}

/**
 * Responsive document image with an accessible lightbox:
 *  - explicit aspect-ratio container (no layout shift)
 *  - lazy loading + async decode
 *  - auto-fit (object-contain) so it never collides with headers/stamps
 *  - tap-to-open lightbox with keyboard controls (Esc, +/-, 0, arrows)
 *  - focus trap while open, focus returned to trigger on close
 *  - pinch-to-zoom on touch devices
 */
export function ImageZoom({ src, alt, caption, ratio = 3 / 2, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={`group relative block w-full overflow-hidden bg-ink/5 border border-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${className}`}
        style={{ aspectRatio: String(ratio) }}
        aria-haspopup="dialog"
        aria-label={`Open larger view: ${alt}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain"
          draggable={false}
        />
        <span
          aria-hidden="true"
          className="absolute bottom-2 right-2 flex items-center gap-1 rounded-sm bg-ink/70 px-2 py-1 text-[9px] uppercase tracking-widest text-paper opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <ZoomIn className="h-3 w-3" /> Zoom
        </span>
      </button>

      {open && (
        <Lightbox
          src={src}
          alt={alt}
          caption={caption}
          onClose={() => {
            setOpen(false);
            // Restore focus to the trigger after the dialog unmounts.
            requestAnimationFrame(() => triggerRef.current?.focus());
          }}
        />
      )}
    </>
  );
}

const ZOOM_MIN = 1;
const ZOOM_MAX = 6;
const ZOOM_STEP = 0.5;
const PAN_STEP = 60;

function Lightbox({
  src,
  alt,
  caption,
  onClose,
}: {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);

  const reset = () => {
    setScale(1);
    setTx(0);
    setTy(0);
  };

  const zoomBy = (delta: number) => {
    setScale((s) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +(s + delta).toFixed(2))));
  };

  // Lock scroll, trap focus, keyboard controls.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const prevActive = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const focusables = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((el) => !el.hasAttribute("disabled"));

    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          e.preventDefault();
          onClose();
          return;
        case "+":
        case "=":
          e.preventDefault();
          zoomBy(ZOOM_STEP);
          return;
        case "-":
        case "_":
          e.preventDefault();
          zoomBy(-ZOOM_STEP);
          return;
        case "0":
          e.preventDefault();
          reset();
          return;
        case "ArrowUp":
          e.preventDefault();
          setTy((y) => y + PAN_STEP);
          return;
        case "ArrowDown":
          e.preventDefault();
          setTy((y) => y - PAN_STEP);
          return;
        case "ArrowLeft":
          e.preventDefault();
          setTx((x) => x + PAN_STEP);
          return;
        case "ArrowRight":
          e.preventDefault();
          setTx((x) => x - PAN_STEP);
          return;
        case "Tab": {
          const nodes = focusables();
          if (nodes.length === 0) {
            e.preventDefault();
            return;
          }
          const first = nodes[0];
          const last = nodes[nodes.length - 1];
          const active = document.activeElement as HTMLElement | null;
          if (e.shiftKey && active === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus();
          }
          return;
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevActive?.focus?.();
    };
  }, [onClose]);

  const describedById = "lightbox-desc";

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[80] bg-ink/95 backdrop-blur-sm flex flex-col animate-ink-fade"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      aria-describedby={caption ? describedById : undefined}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-paper/10">
        <div className="text-[10px] uppercase tracking-widest text-paper/70 truncate" title={alt}>
          {alt}
        </div>
        <div className="flex items-center gap-1" role="toolbar" aria-label="Image controls">
          <button
            type="button"
            onClick={() => zoomBy(-ZOOM_STEP)}
            disabled={scale <= ZOOM_MIN}
            className="p-2 text-paper hover:text-stamp disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp rounded-sm"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-5 w-5" aria-hidden="true" />
          </button>
          <span
            className="text-[10px] tabular-nums uppercase tracking-widest text-paper/70 min-w-[3ch] text-center"
            aria-live="polite"
            aria-atomic="true"
          >
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoomBy(ZOOM_STEP)}
            disabled={scale >= ZOOM_MAX}
            className="p-2 text-paper hover:text-stamp disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp rounded-sm"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={reset}
            className="p-2 text-paper hover:text-stamp focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp rounded-sm"
            aria-label="Reset zoom and position"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-2 text-paper hover:text-stamp focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stamp rounded-sm"
            aria-label="Close image viewer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scroll container enables pinch-to-zoom via native gesture on mobile */}
      <div
        className="flex-1 overflow-auto flex items-center justify-center p-4"
        style={{ touchAction: "pinch-zoom" }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <img
          src={src}
          alt={alt}
          className="max-w-none select-none transition-transform duration-150 will-change-transform"
          style={{
            transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
            transformOrigin: "center center",
            maxHeight: "none",
          }}
          draggable={false}
        />
      </div>

      <div
        id={describedById}
        className="px-4 py-2 text-center text-[10px] uppercase tracking-widest text-paper/60 flex items-center justify-center gap-3 flex-wrap"
      >
        {caption && <span className="normal-case tracking-normal text-paper/80">{caption}</span>}
        <span className="inline-flex items-center gap-1">
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
          Keys: Esc close · + / − zoom · 0 reset · ← ↑ → ↓ pan · Pinch on touch
        </span>
      </div>
    </div>
  );
}
