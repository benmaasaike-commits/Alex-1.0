import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { useServerFn } from "@tanstack/react-start";
import {
  Share2,
  Bookmark,
  Copy,
  X,
  Image as ImageIcon,
  Twitter,
  Facebook,
  Link as LinkIcon,
  Instagram,
  RefreshCw,
  Music,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { BookId } from "@/lib/books";
import { renderCanvasSvg } from "@/lib/canvas-render.functions";
import { BOOKS } from "@/lib/books";
import {
  storeLine,
  storeList,
  preorderTail,
  preorderUrl,
  getLuluStore,
  getSelarStore,
} from "@/lib/preorder";
import { SaveHighlightPopover } from "./SaveHighlightPopover";

/** A share card carries a short passage up to 40 words to prevent mobile overflow and text leaks. */
export const MAX_SHARE_WORDS = 40;
export const MAX_SHARE_CHARS = 300;

function trimTo40Words(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= MAX_SHARE_WORDS) return text.trim();
  return words.slice(0, MAX_SHARE_WORDS).join(" ") + "…";
}

/** Per-book presentation for the share card + toolbar. */
export interface ShareBrand {
  bookId: BookId;
  /** wordmark printed on the card, e.g. SPOOK */
  name: string;
  /** small line under the wordmark, e.g. Anthology */
  sub: string;
  /** archive line, e.g. "Bureau · File 03/54" */
  fileLabel: string;
  /** badge, e.g. "Archival File" or "A Love Story" */
  kindLabel: string;
  /** file-name prefix for exports */
  slug: string;
  theme: "archive" | "blue";
}

export interface ShareStory {
  id: number;
  title: string;
  pageCount: number;
}

interface Props {
  text: string;
  x: number;
  y: number;
  story: ShareStory;
  brand: ShareBrand;
  pageNumber: number;
  onClose: () => void;
}

export function SelectionMenu({ text, x, y, story, brand, pageNumber, onClose }: Props) {
  const [cardOpen, setCardOpen] = useState<"card" | "canvas" | "spotify" | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const blue = brand.theme === "blue";
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const tooLong = wordCount > MAX_SHARE_WORDS;
  const bookAuthor = BOOKS.find((b) => b.id === brand.bookId)?.author ?? "";
  const buyUrl = preorderUrl(brand.bookId);

  const copy = async () => {
    await navigator.clipboard.writeText(
      `"${story.title}" — ${brand.name} by ${bookAuthor}\nRead online & pre-order: ${buyUrl}`,
    );
    toast.success("Book link copied (manuscript protected against text leaks)");
    onClose();
  };

  const save = async () => {
    const { data: sess } = await supabase.auth.getSession();
    if (!sess?.session) {
      toast.error(blue ? "Sign in to save highlights" : "Verify cipher to save highlights");
      return;
    }
    setSaveOpen(true);
  };

  const barClass = blue
    ? "z-40 flex items-center overflow-hidden rounded-full border border-border bg-card font-body text-xs book-shadow"
    : "z-40 flex items-center gap-0.5 bg-ink text-paper border border-paper/20 shadow-lg font-mono text-xs";
  const btnClass = blue
    ? "flex items-center gap-1.5 px-3.5 py-2.5 hover:bg-primary/10"
    : "flex items-center gap-1.5 px-3 py-2 hover:bg-stamp uppercase tracking-widest text-[10px]";
  const sepClass = blue ? " border-l border-border" : " border-l border-paper/20";

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: `${x}px`,
          top: `${y}px`,
          transform: "translate(-50%, -100%)",
        }}
        className={barClass}
      >
        <button onClick={copy} className={btnClass}>
          <Copy className="h-3 w-3" /> Copy
        </button>
        <button onClick={save} className={btnClass + sepClass}>
          <Bookmark className="h-3 w-3" /> Save
        </button>
        <button
          onClick={() => setCardOpen("card")}
          disabled={tooLong}
          title={tooLong ? "Select up to 40 words to generate a card" : "Share card"}
          className={btnClass + sepClass + (tooLong ? " opacity-40 cursor-not-allowed" : "")}
        >
          <Share2 className="h-3 w-3" /> Card
        </button>
        <button
          onClick={() => setCardOpen("canvas")}
          disabled={tooLong}
          className={btnClass + sepClass + (tooLong ? " opacity-40 cursor-not-allowed" : "")}
          title={
            tooLong ? "Select up to 40 words to generate a story card" : "Story / Canvas format"
          }
        >
          <ImageIcon className="h-3 w-3" /> Story
        </button>
        <button
          onClick={() => setCardOpen("spotify")}
          disabled={tooLong}
          className={btnClass + sepClass + (tooLong ? " opacity-40 cursor-not-allowed" : "")}
          title="Spotify Share (Canvas)"
        >
          <Music className="h-3 w-3" /> Spotify
        </button>
        <button
          onClick={onClose}
          aria-label="Close selection menu"
          className={
            (blue
              ? "px-3 py-2.5 hover:bg-primary/10"
              : "flex items-center px-2 py-2 hover:bg-stamp") + sepClass
          }
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      {saveOpen && (
        <div
          style={{
            position: "absolute",
            left: `${x}px`,
            top: `${y + 12}px`,
            transform: "translate(-50%, 0)",
          }}
          className="z-50"
        >
          <SaveHighlightPopover
            bookId={brand.bookId}
            storyId={story.id}
            pageNumber={pageNumber}
            quote={text}
            theme={brand.theme}
            onDone={() => {
              setSaveOpen(false);
              onClose();
            }}
          />
        </div>
      )}

      {cardOpen && (
        <ShareCardModal
          variant={cardOpen === "spotify" ? "canvas" : cardOpen}
          isSpotify={cardOpen === "spotify"}
          quote={text}
          story={story}
          brand={brand}
          pageNumber={pageNumber}
          onClose={() => {
            setCardOpen(null);
            onClose();
          }}
        />
      )}
    </>
  );
}

function ShareCardModal({
  variant,
  isSpotify = false,
  quote,
  story,
  brand,
  pageNumber,
  onClose,
}: {
  variant: "card" | "canvas";
  isSpotify?: boolean;
  quote: string;
  story: ShareStory;
  brand: ShareBrand;
  pageNumber: number;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const [cardVariant, setCardVariant] = useState<"card" | "canvas">(variant);
  const isCanvas = cardVariant === "canvas" || isSpotify;

  // Responsive card sizing — scale down on narrow viewports
  const baseW = isCanvas ? 360 : 480;
  const baseH = isCanvas ? 640 : 480;
  const [vw, setVw] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1024,
  );
  useEffect(() => {
    const h = () => setVw(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  const maxAllowedW = Math.min(vw - 48, vw >= 1024 ? (isCanvas ? 340 : 440) : isCanvas ? 320 : 420);
  const scale = Math.min(1, maxAllowedW / baseW);
  const displayW = baseW * scale;
  const displayH = baseH * scale;

  /** Each book gets its own card art direction. */
  const blueCard = brand.theme === "blue";
  const stores = storeList(brand.bookId);
  const storeNames = storeLine(brand.bookId);
  const buyUrl = preorderUrl(brand.bookId);
  const bookAuthor = BOOKS.find((b) => b.id === brand.bookId)?.author ?? "";

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  const renderServer = useServerFn(renderCanvasSvg);

  const renderViaServer = async (): Promise<string> => {
    const { svg } = await renderServer({
      data: {
        quote,
        storyTitle: story.title,
        storyId: story.id,
        pageNumber,
        pageCount: story.pageCount,
        typeLabel: brand.kindLabel,
        bookName: brand.name,
        bookAuthor,
        storeNames,
        preorderUrl: buyUrl,
        anchor: null,
      },
    });
    return await svgToPngDataUrl(svg, isCanvas ? 720 : 960, isCanvas ? 1280 : 1200);
  };

  const render = async (): Promise<string> => {
    if (!ref.current) return renderViaServer();
    try {
      return await toPng(ref.current, {
        pixelRatio: 2,
        cacheBust: true,
        skipFonts: true,
        fontEmbedCSS: "",
        backgroundColor: blueCard ? "#FDF7F3" : "#0a0a0a",
        fetchRequestInit: { mode: "cors" },
        skipAutoScale: true,
      });
    } catch (e) {
      console.warn("html-to-image failed, using server fallback", e);
      return renderViaServer();
    }
  };

  const download = async (opts: { plain?: boolean } = {}) => {
    setBusy(true);
    setRenderError(null);
    try {
      const dataUrl = await render();
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${brand.slug}-${story.id}-p${pageNumber}${isCanvas ? "-canvas" : ""}.png`;
      a.click();
      toast.success("Book quote card saved");
    } catch (e) {
      console.error(e);
      const msg = e instanceof Error ? e.message : String(e);
      setRenderError(`Card render failed (${msg}).`);
    } finally {
      setBusy(false);
    }
  };

  const defaultCaption = useMemo(() => {
    const lulu = getLuluStore(brand.bookId);
    const selar = getSelarStore(brand.bookId);
    return `Read "${story.title}" from ${brand.name} (by ${bookAuthor}).\n\nPre-order official copies on Lulu & Selar:\n• Lulu: ${lulu?.url ?? buyUrl}\n• Selar: ${selar?.url ?? buyUrl}`;
  }, [story.title, brand.name, brand.bookId, bookAuthor, buyUrl]);

  const [caption, setCaption] = useState(defaultCaption);
  const captionEditedRef = useRef(false);
  useEffect(() => {
    if (!captionEditedRef.current) setCaption(defaultCaption);
  }, [defaultCaption]);

  const shareNative = async () => {
    if (!navigator.share) {
      toast.message("Native share unavailable — pick a platform below");
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await render();
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `${brand.slug}-${story.id}.png`, { type: "image/png" });
      const payload: ShareData = { title: `${brand.name} · ${story.title}`, text: caption };
      if ("canShare" in navigator && (navigator as Navigator).canShare?.({ files: [file] })) {
        payload.files = [file];
      }
      await navigator.share(payload);
    } catch (e) {
      console.error(e);
    } finally {
      setBusy(false);
    }
  };

  const openIntent = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

  const shareX = () =>
    openIntent(`https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`);
  const shareFacebook = () =>
    openIntent(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        buyUrl,
      )}&quote=${encodeURIComponent(caption)}`,
    );
  const shareReddit = () =>
    openIntent(
      `https://www.reddit.com/submit?title=${encodeURIComponent(
        `${brand.name} · ${story.title}`,
      )}&text=${encodeURIComponent(caption)}`,
    );
  const shareWhatsApp = async () => {
    setBusy(true);
    try {
      const dataUrl = await render();
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `${brand.slug}-${story.id}-p${pageNumber}-card.png`, {
        type: "image/png",
      });

      await navigator.clipboard.writeText(caption).catch(() => {});

      if ("canShare" in navigator && (navigator as Navigator).canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${brand.name} Book Passage`,
          text: caption,
        });
        toast.success("Card sent to share sheet — select WhatsApp Status!");
        return;
      }

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${brand.slug}-${story.id}-p${pageNumber}-status.png`;
      a.click();
      toast.success("PNG card saved & caption copied! Select image for your WhatsApp Status.");

      const isMobile =
        typeof navigator !== "undefined" && /iPhone|iPad|Android/i.test(navigator.userAgent || "");
      openIntent(
        isMobile
          ? `whatsapp://send?text=${encodeURIComponent(caption)}`
          : `https://api.whatsapp.com/send?text=${encodeURIComponent(caption)}`,
      );
    } catch (e) {
      console.error(e);
      openIntent(`https://api.whatsapp.com/send?text=${encodeURIComponent(caption)}`);
    } finally {
      setBusy(false);
    }
  };

  const shareInstagram = async () => {
    setBusy(true);
    try {
      const dataUrl = await render();
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `${brand.slug}-${story.id}-p${pageNumber}-story.png`, {
        type: "image/png",
      });

      await navigator.clipboard.writeText(caption).catch(() => {});

      if ("canShare" in navigator && (navigator as Navigator).canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${brand.name} Story Card`,
          text: caption,
        });
        toast.success("Story card sent — select Instagram Stories!");
        return;
      }

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${brand.slug}-${story.id}-p${pageNumber}-story.png`;
      a.click();
      toast.success(
        "Story card saved & caption copied! Create an Instagram Story and select the image.",
      );

      const isMobile =
        typeof navigator !== "undefined" && /iPhone|iPad|Android/i.test(navigator.userAgent || "");
      openIntent(isMobile ? "instagram://story-camera" : "https://www.instagram.com/");
    } catch (e) {
      console.error(e);
      toast.error("Could not prepare Instagram Story card");
    } finally {
      setBusy(false);
    }
  };

  const copyCaption = async () => {
    await navigator.clipboard.writeText(caption);
    toast.success("Caption copied — paste into your post");
  };

  const trimmed = trimTo40Words(quote);
  const [cardTheme, setCardTheme] = useState<"leather" | "linen" | "archival" | "blush" | "spotify">(
    isSpotify ? "spotify" : blueCard ? "blush" : "leather",
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-ink/95 border border-paper/20 rounded-3xl p-4 sm:p-6 shadow-2xl text-paper my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-paper/15 pb-3 mb-4 sm:mb-6 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-stamp animate-pulse" />
            <span className="text-xs uppercase tracking-[0.25em] font-bold text-paper">
              Book Share Card Studio
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-paper/60 hover:text-paper hover:bg-paper/10 transition-colors"
            title="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Responsive Grid: Single column on mobile, Two-column layout on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-full">
          {/* Controls & Options Column */}
          <div className="lg:col-span-6 flex flex-col gap-4 font-mono text-xs order-2 lg:order-1">
            {/* Format & Style Selectors */}
            <div className="bg-paper/5 border border-paper/15 rounded-2xl p-4 space-y-3">
              <div className="text-[10px] uppercase tracking-[0.25em] text-paper/60 font-bold">
                1. Card Format
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCardVariant("canvas")}
                  className={`px-3 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 text-[11px] border ${
                    isCanvas
                      ? "bg-stamp text-paper border-stamp font-bold shadow-md"
                      : "bg-paper/5 text-paper/70 border-paper/20 hover:border-paper/40 hover:text-paper"
                  }`}
                >
                  📱 9:16 Story
                </button>
                <button
                  type="button"
                  onClick={() => setCardVariant("card")}
                  className={`px-3 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 text-[11px] border ${
                    !isCanvas
                      ? "bg-paper text-ink border-paper font-bold shadow-md"
                      : "bg-paper/5 text-paper/70 border-paper/20 hover:border-paper/40 hover:text-paper"
                  }`}
                >
                  🖼 1:1 Square
                </button>
              </div>

              <div className="text-[10px] uppercase tracking-[0.25em] text-paper/60 font-bold pt-2 border-t border-paper/10">
                2. Book Binding Theme
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  type="button"
                  onClick={() => setCardTheme("leather")}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                    cardTheme === "leather"
                      ? "border-[#D4AF37] bg-[#D4AF37]/25 text-[#D4AF37] font-bold shadow-sm"
                      : "border-paper/20 text-paper/80 hover:border-[#D4AF37]/60 hover:text-paper"
                  }`}
                >
                  📖 Gilded Leather
                </button>
                <button
                  type="button"
                  onClick={() => setCardTheme("linen")}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                    cardTheme === "linen"
                      ? "border-[#E8E4DB] bg-[#E8E4DB]/25 text-[#E8E4DB] font-bold shadow-sm"
                      : "border-paper/20 text-paper/80 hover:border-[#E8E4DB]/60 hover:text-paper"
                  }`}
                >
                  🧵 Stitched Linen
                </button>
                <button
                  type="button"
                  onClick={() => setCardTheme("archival")}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                    cardTheme === "archival"
                      ? "border-stamp bg-stamp/25 text-stamp font-bold shadow-sm"
                      : "border-paper/20 text-paper/80 hover:border-stamp/60 hover:text-paper"
                  }`}
                >
                  📜 Archival Deckle
                </button>
                <button
                  type="button"
                  onClick={() => setCardTheme("blush")}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                    cardTheme === "blush"
                      ? "border-[#E7A9C1] bg-[#E7A9C1]/25 text-[#E7A9C1] font-bold shadow-sm"
                      : "border-paper/20 text-paper/80 hover:border-[#E7A9C1]/60 hover:text-paper"
                  }`}
                >
                  🌸 Blush Hardcover
                </button>
                <button
                  type="button"
                  onClick={() => setCardTheme("spotify")}
                  className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                    cardTheme === "spotify"
                      ? "border-[#1DB954] bg-[#1DB954]/25 text-[#1DB954] font-bold shadow-sm"
                      : "border-paper/20 text-paper/80 hover:border-[#1DB954]/60 hover:text-paper"
                  }`}
                >
                  🎧 Spotify Canvas
                </button>
              </div>
            </div>

            {/* Caption Editor */}
            <CaptionEditor
              caption={caption}
              onChange={(v) => {
                captionEditedRef.current = true;
                setCaption(v);
              }}
              onReset={() => {
                captionEditedRef.current = false;
                setCaption(defaultCaption);
              }}
              isCanvas={isCanvas}
            />

            {/* Actions & Social Intention */}
            <div className="bg-paper/5 border border-paper/15 rounded-2xl p-4 flex flex-col gap-3">
              <div className="text-[10px] uppercase tracking-[0.25em] text-paper/60 font-bold">
                3. Download &amp; Share
              </div>

              {/* Primary Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => download()}
                  disabled={busy}
                  className="flex-1 bg-paper text-ink px-4 py-2.5 rounded-xl uppercase tracking-widest text-[10px] font-bold hover:bg-stamp hover:text-paper disabled:opacity-50 transition-all shadow-sm"
                >
                  {busy ? "Rendering…" : "Download PNG Card"}
                </button>
                {typeof navigator !== "undefined" && "share" in navigator && (
                  <button
                    onClick={shareNative}
                    disabled={busy}
                    className="border border-paper/40 text-paper px-4 py-2.5 rounded-xl uppercase tracking-widest text-[10px] hover:bg-paper/10 disabled:opacity-50 transition-all rounded-xl"
                  >
                    Share Sheet…
                  </button>
                )}
              </div>

              {/* Instant Social Sharing */}
              <div className="pt-2 border-t border-paper/10 flex flex-col gap-2">
                <div className="text-[9px] uppercase tracking-wider text-paper/50">
                  Instant Social Status &amp; Stories
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={shareWhatsApp}
                    disabled={busy}
                    className="flex items-center gap-1.5 border border-[#25D366]/50 bg-[#25D366]/15 text-[#25D366] px-3 py-1.5 rounded-lg uppercase tracking-widest text-[10px] font-bold hover:bg-[#25D366] hover:text-black transition-all"
                    title="Share PNG card directly to WhatsApp Status or Chat"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
                    WhatsApp
                  </button>

                  <button
                    onClick={shareInstagram}
                    disabled={busy}
                    className="flex items-center gap-1.5 border border-[#E1306C]/50 bg-[#E1306C]/15 text-[#E1306C] px-3 py-1.5 rounded-lg uppercase tracking-widest text-[10px] font-bold hover:bg-[#E1306C] hover:text-white transition-all"
                    title="Share 9:16 Story card to Instagram Stories"
                  >
                    <Instagram className="h-3 w-3" />
                    Instagram
                  </button>

                  <SocialBtn
                    onClick={shareX}
                    label="X / Twitter"
                    icon={<Twitter className="h-3 w-3" />}
                  />
                  <SocialBtn
                    onClick={shareFacebook}
                    label="Facebook"
                    icon={<Facebook className="h-3 w-3" />}
                  />
                  <SocialBtn onClick={shareReddit} label="Reddit" />
                  <SocialBtn
                    onClick={copyCaption}
                    label="Copy Caption"
                    icon={<LinkIcon className="h-3 w-3" />}
                  />
                </div>
              </div>
            </div>

            {stores.length > 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t border-paper/15">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/60 font-bold flex items-center justify-between">
                  <span>Pre-order Promotional Store Links</span>
                  <span className="text-[8px] text-stamp font-sans uppercase">
                    Lulu &amp; Selar Official
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {stores.map((s) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-1.5 border border-paper/30 bg-paper/10 text-paper px-3 py-2 rounded-xl font-mono text-[10px] uppercase font-bold hover:bg-paper hover:text-ink transition-all shadow-sm"
                    >
                      <span>Pre-order on {s.name}</span>
                      <span className="text-[9px] font-sans opacity-70">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {renderError && (
              <div
                role="alert"
                className="w-full border border-stamp bg-stamp/10 text-paper px-3 py-2 font-mono text-[11px] flex flex-col gap-2 rounded-xl"
              >
                <div className="text-[10px] uppercase tracking-widest text-stamp font-bold">
                  ⚠ Render failed
                </div>
                <div className="leading-relaxed">{renderError}</div>
              </div>
            )}
          </div>

          {/* Right Column: Card Preview Panel */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center gap-3 w-full max-w-full overflow-hidden order-1 lg:order-2 lg:sticky lg:top-0">
            <div className="text-[10px] uppercase tracking-[0.25em] font-mono text-paper/60 flex items-center gap-2">
              <span>Card Live Preview</span>
              <span className="text-paper/40">·</span>
              <span className="text-stamp font-bold">{isCanvas ? "9:16 Story" : "1:1 Square"}</span>
            </div>

            <div
              style={{ width: displayW, height: displayH }}
              className="relative flex-shrink-0 transition-all duration-300 shadow-2xl rounded-2xl overflow-hidden max-w-full"
            >
              {cardTheme === "leather" && (
                <div
                  ref={ref}
                  className="share-card relative overflow-hidden origin-top-left rounded-2xl text-paper shadow-2xl flex"
                  style={{
                    width: baseW,
                    height: baseH,
                    transform: `scale(${scale})`,
                    backgroundColor: "#120E0B",
                    fontFamily: "'Libre Baskerville', Georgia, serif",
                  }}
                >
                  {/* Visual Book Spine Column on Left */}
                  <div className="w-12 sm:w-14 bg-[#0A0806] border-r border-[#D4AF37]/50 relative flex flex-col justify-between items-center py-6 flex-shrink-0 shadow-[inset_-4px_0_12px_rgba(0,0,0,0.8)]">
                    {/* Top Spine Rib */}
                    <div className="w-full border-y border-[#D4AF37]/40 py-1 flex justify-center">
                      <div className="w-6 h-0.5 bg-[#D4AF37]/70 rounded-full" />
                    </div>

                    {/* Vertical Spine Title */}
                    <div className="writing-mode-vertical rotate-180 font-mono text-[9px] uppercase tracking-[0.3em] text-[#D4AF37] opacity-85 font-semibold whitespace-nowrap">
                      BOUND EDITION · {brand.name}
                    </div>

                    {/* Bottom Spine Rib */}
                    <div className="w-full border-y border-[#D4AF37]/40 py-1 flex justify-center">
                      <div className="w-6 h-0.5 bg-[#D4AF37]/70 rounded-full" />
                    </div>
                  </div>

                  {/* Book Spine Crease Shadow */}
                  <div className="absolute left-12 sm:left-14 top-0 bottom-0 w-6 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-10" />

                  {/* Main Passage Page Area */}
                  <div className="relative flex-1 h-full flex flex-col justify-between p-7 sm:p-9 bg-gradient-to-br from-[#181411] via-[#120E0B] to-[#0A0806]">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-3">
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D4AF37] font-bold truncate">
                          {brand.name}
                        </span>
                        <span className="text-[#D4AF37]/40 text-xs">·</span>
                        <span className="font-serif italic text-xs text-paper/90 truncate">
                          {story.title}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-paper/60 flex-shrink-0 ml-2">
                        p.{pageNumber}
                      </span>
                    </div>

                    {/* Quote Center Block */}
                    <div className="my-auto py-4">
                      <blockquote
                        className="leading-relaxed text-paper tracking-normal relative"
                        style={{
                          fontSize: isCanvas ? 21 : 24,
                          lineHeight: 1.55,
                          textShadow: "0 2px 12px rgba(0,0,0,0.9)",
                        }}
                      >
                        <span
                          style={{
                            color: "#D4AF37",
                            fontSize: 48,
                            lineHeight: 0,
                            marginRight: 6,
                            verticalAlign: "-14px",
                          }}
                        >
                          &ldquo;
                        </span>
                        {trimmed}
                      </blockquote>
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-[#D4AF37]/25 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-serif text-lg font-bold text-paper tracking-wide">
                          {brand.name}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4AF37] mt-0.5 truncate">
                          by {bookAuthor}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-mono text-[8px] uppercase tracking-widest text-paper/50">
                          Official Copy
                        </div>
                        <div className="font-mono text-[9px] text-[#D4AF37] font-bold truncate max-w-[150px]">
                          {buyUrl}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {cardTheme === "linen" && (
                <div
                  ref={ref}
                  className="share-card relative overflow-hidden origin-top-left rounded-2xl text-paper shadow-2xl flex"
                  style={{
                    width: baseW,
                    height: baseH,
                    transform: `scale(${scale})`,
                    backgroundColor: "#161922",
                    fontFamily: "'Libre Baskerville', Georgia, serif",
                  }}
                >
                  {/* Visual Fabric Spine + Bookmark Ribbon */}
                  <div className="w-12 sm:w-14 bg-[#10131B] border-r-2 border-dashed border-[#E8E4DB]/30 relative flex flex-col justify-between items-center py-6 flex-shrink-0 shadow-inner">
                    {/* Vermillion Bookmark Ribbon */}
                    <div className="absolute top-0 left-3 w-4 h-24 bg-stamp shadow-md z-10 rounded-b-sm border-b-2 border-b-ink/40" />

                    <div className="writing-mode-vertical rotate-180 font-mono text-[9px] uppercase tracking-[0.28em] text-[#E8E4DB]/70 font-semibold whitespace-nowrap mt-20">
                      STITCHED LINEN EDITION
                    </div>
                  </div>

                  {/* Spine Crease Gradient */}
                  <div className="absolute left-12 sm:left-14 top-0 bottom-0 w-6 bg-gradient-to-r from-black/50 to-transparent pointer-events-none z-10" />

                  {/* Main Content Area */}
                  <div className="relative flex-1 h-full flex flex-col justify-between p-7 sm:p-9 bg-gradient-to-br from-[#1C202B] via-[#161922] to-[#10121A]">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-paper/20 pb-3">
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E8E4DB] font-bold truncate">
                          {brand.name}
                        </span>
                        <span className="text-paper/40 text-xs">·</span>
                        <span className="font-serif italic text-xs text-paper/90 truncate">
                          {story.title}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-paper/60 flex-shrink-0 ml-2">
                        p.{pageNumber}
                      </span>
                    </div>

                    {/* Quote */}
                    <div className="my-auto py-4">
                      <blockquote
                        className="leading-relaxed text-paper tracking-tight"
                        style={{
                          fontSize: isCanvas ? 21 : 24,
                          lineHeight: 1.55,
                          textShadow: "0 2px 10px rgba(0,0,0,0.5)",
                        }}
                      >
                        <span className="text-stamp font-serif text-3xl mr-1">&ldquo;</span>
                        {trimmed}
                      </blockquote>
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-paper/20 flex items-center justify-between">
                      <div>
                        <div className="font-serif text-base font-bold text-paper">
                          {brand.name}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-widest text-paper/70">
                          by {bookAuthor}
                        </div>
                      </div>
                      <div className="border border-paper/40 rounded-sm px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-paper/90 font-bold">
                        Official Copy
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {cardTheme === "archival" && (
                <div
                  ref={ref}
                  className="share-card relative bg-ink text-paper overflow-hidden origin-top-left rounded-2xl shadow-2xl p-4 sm:p-5 flex flex-col justify-center"
                  style={{
                    width: baseW,
                    height: baseH,
                    transform: `scale(${scale})`,
                    fontFamily: "'Courier Prime', monospace",
                  }}
                >
                  {/* Paper Deckle Sheet Card Inside */}
                  <div className="relative w-full h-full bg-paper text-ink rounded-lg p-6 sm:p-8 flex flex-col justify-between shadow-2xl border border-paper-dark overflow-hidden">
                    {/* Book Spine Crease Shadow on Left */}
                    <div className="absolute left-0 top-0 bottom-0 w-5 bg-gradient-to-r from-ink/20 to-transparent pointer-events-none" />

                    {/* Archival Classification Stamp */}
                    <div
                      className="absolute"
                      style={{
                        right: 20,
                        top: isCanvas ? 32 : 40,
                        transform: "rotate(-10deg)",
                        border: "2px solid #b8412d",
                        color: "#b8412d",
                        padding: "4px 8px",
                        fontSize: 10,
                        letterSpacing: "0.25em",
                        textTransform: "uppercase",
                        fontWeight: "bold",
                      }}
                    >
                      OFFICIAL PASSAGE
                    </div>

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-ink/20 pb-2">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-stamp font-bold truncate">
                          {brand.name}
                        </span>
                        <span className="text-ink/40 text-xs">·</span>
                        <span className="font-serif italic text-xs text-ink/90 truncate">
                          {story.title}
                        </span>
                      </div>
                      <span className="text-[9px] text-ink/60 font-mono flex-shrink-0 ml-2">
                        p.{pageNumber}
                      </span>
                    </div>

                    {/* Quote */}
                    <div className="my-auto py-3">
                      <blockquote
                        className="text-ink leading-relaxed"
                        style={{
                          fontFamily: "'Courier Prime', 'Special Elite', monospace",
                          fontSize: isCanvas ? 19 : 22,
                          lineHeight: 1.5,
                        }}
                      >
                        <span className="text-stamp font-bold text-2xl mr-1">&ldquo;</span>
                        {trimmed}
                      </blockquote>
                    </div>

                    {/* Footer */}
                    <div className="flex items-end justify-between border-t border-ink/20 pt-3">
                      <div>
                        <div className="text-stamp font-bold font-serif text-lg tracking-wide">
                          {brand.name}
                        </div>
                        <div className="text-[9px] uppercase tracking-[0.18em] text-ink/70 font-mono mt-0.5 truncate">
                          by {bookAuthor}
                        </div>
                      </div>
                      <div className="text-right text-[8px] text-ink/70 font-mono">
                        <div>READ ONLINE</div>
                        <div className="text-stamp font-bold">{buyUrl}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {cardTheme === "blush" && (
                <div
                  ref={ref}
                  className="share-card relative overflow-hidden origin-top-left rounded-2xl shadow-2xl flex text-paper"
                  style={{
                    width: baseW,
                    height: baseH,
                    transform: `scale(${scale})`,
                    backgroundColor: "#231A21",
                    fontFamily: "'Libre Baskerville', Georgia, serif",
                  }}
                >
                  {/* Visual Rosewood Hardcover Spine */}
                  <div className="w-12 sm:w-14 bg-[#1A1218] border-r-2 border-[#E7A9C1]/60 relative flex flex-col justify-between items-center py-6 flex-shrink-0 shadow-inner">
                    <div className="writing-mode-vertical rotate-180 font-mono text-[9px] uppercase tracking-[0.28em] text-[#E7A9C1] font-semibold whitespace-nowrap">
                      HARDCOVER EDITION
                    </div>
                  </div>

                  {/* Spine Crease Shadow */}
                  <div className="absolute left-12 sm:left-14 top-0 bottom-0 w-6 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-10" />

                  {/* Main Content */}
                  <div className="relative flex-1 h-full flex flex-col justify-between p-7 sm:p-9 bg-gradient-to-br from-[#2D212A] via-[#231A21] to-[#181116]">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-[#E7A9C1]/30 pb-2.5">
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7A9C1] font-bold truncate">
                          {brand.name}
                        </span>
                        <span className="text-paper/40 text-xs">·</span>
                        <span className="font-serif italic text-xs text-paper/90 truncate">
                          {story.title}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-paper/60 flex-shrink-0 ml-2">
                        p.{pageNumber}
                      </span>
                    </div>

                    {/* Quote */}
                    <div className="my-auto py-4">
                      <blockquote
                        style={{
                          fontSize: isCanvas ? 21 : 24,
                          lineHeight: 1.6,
                          color: "#FDF7F9",
                        }}
                      >
                        <span
                          style={{
                            color: "#E7A9C1",
                            fontSize: 44,
                            lineHeight: 0,
                            marginRight: 6,
                            verticalAlign: "-12px",
                          }}
                        >
                          &ldquo;
                        </span>
                        {trimmed}
                      </blockquote>
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-[#E7A9C1]/30 flex items-center justify-between">
                      <div>
                        <div
                          style={{
                            fontSize: 17,
                            color: "#E7A9C1",
                            fontWeight: "bold",
                          }}
                        >
                          {brand.name}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/70 mt-0.5">
                          by {bookAuthor}
                        </div>
                      </div>
                      <div className="text-right font-mono text-[8px] uppercase tracking-widest text-paper/60">
                        <div>OFFICIAL COPY</div>
                        <div className="text-[#E7A9C1] font-bold">{buyUrl}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {cardTheme === "spotify" && (
                <div
                  ref={ref}
                  className="share-card relative overflow-hidden origin-top-left rounded-2xl shadow-2xl flex flex-col justify-end p-8"
                  style={{
                    width: baseW,
                    height: baseH,
                    transform: `scale(${scale})`,
                    backgroundColor: "#000",
                    fontFamily: "'Libre Baskerville', Georgia, serif",
                  }}
                >
                  {/* Spotify Looping Backdrop Placeholder (Gradients) */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-0" />
                  <div className="absolute inset-0 opacity-40 animate-aurora mix-blend-screen bg-[radial-gradient(circle_at_50%_50%,#1DB954,transparent_70%)]" />

                  <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#1DB954] rounded-full flex items-center justify-center shadow-lg">
                        <Music className="text-black h-6 w-6" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.2em] text-[#1DB954] font-bold">
                          Now Reading
                        </div>
                        <div className="text-white text-sm font-bold truncate">
                          {story.title}
                        </div>
                      </div>
                    </div>

                    <blockquote
                      className="text-white leading-relaxed italic"
                      style={{
                        fontSize: isCanvas ? 22 : 24,
                        textShadow: "0 2px 20px rgba(0,0,0,0.8)",
                      }}
                    >
                      &ldquo;{trimmed}&rdquo;
                    </blockquote>

                    <div className="flex items-center justify-between pt-4 border-t border-white/20">
                      <div className="text-white/60 text-[9px] uppercase tracking-widest font-mono">
                        SPOOK · {brand.fileLabel}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-eq-1" />
                        <div className="w-1.5 h-3 bg-[#1DB954] rounded-full animate-eq-2" />
                        <div className="w-1.5 h-2 bg-white/40 rounded-full animate-eq-3" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="text-[9px] font-mono uppercase tracking-widest text-paper/40 text-center">
              {isCanvas
                ? "Portrait · Story Canvas 9:16 (WhatsApp Status & IG Stories)"
                : "Square · Social Quote Card 1:1"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SocialBtn({
  onClick,
  label,
  icon,
}: {
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 border border-paper/25 text-paper/80 px-3 py-1.5 uppercase tracking-widest text-[10px] hover:border-stamp hover:text-stamp"
    >
      {icon}
      {label}
    </button>
  );
}

function PaperFallbackBackdrop() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at 30% 20%, #2a2622 0%, #14100e 55%, #0a0806 100%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-40 mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(232,228,219,0.05) 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, rgba(232,228,219,0.04) 0 2px, transparent 2px 8px)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink/20 to-ink/80" />
    </>
  );
}

function trim(s: string, max: number) {
  if (s.length <= max) return s;
  const slice = s.slice(0, max);
  const lastSpace = slice.lastIndexOf(" ");
  const base = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice;
  return base.replace(/[\s.,;:!?—-]+$/, "") + "…";
}

const PLATFORM_LIMITS: Array<{ label: string; limit: number }> = [
  { label: "X", limit: 280 },
  { label: "Bluesky", limit: 300 },
  { label: "IG", limit: 2200 },
  { label: "FB", limit: 63206 },
];

// Word-boundary slice — never cuts mid-word if there's a reasonable break.
function wordSlice(s: string, max: number): string {
  if (s.length <= max) return s;
  const raw = s.slice(0, max);
  const lastSpace = raw.lastIndexOf(" ");
  const base = lastSpace > max * 0.5 ? raw.slice(0, lastSpace) : raw;
  return base.replace(/[\s.,;:!?—-]+$/, "");
}

// Trim the QUOTE portion of a caption to fit `limit` chars, preserving the
// trailing attribution/URL block after the first blank line. Trims by whole
// words to avoid awkward mid-word cutoffs.
function autoTrimCaption(caption: string, limit: number): string {
  if (caption.length <= limit) return caption;
  const splitIdx = caption.indexOf("\n\n");
  if (splitIdx === -1) return wordSlice(caption, Math.max(0, limit - 1)) + "…";
  const head = caption.slice(0, splitIdx);
  const tail = caption.slice(splitIdx);
  const budget = limit - tail.length - 1;
  if (budget < 20) return wordSlice(caption, Math.max(0, limit - 1)) + "…";
  const openQuote = head.startsWith('"') ? '"' : "";
  const closeQuote = head.endsWith('"') ? '"' : "";
  const inner = head.slice(openQuote.length, head.length - closeQuote.length);
  const room = budget - openQuote.length - closeQuote.length - 1;
  const trimmedInner = wordSlice(inner, Math.max(0, room)) + "…";
  return `${openQuote}${trimmedInner}${closeQuote}${tail}`;
}

function CaptionEditor({
  caption,
  onChange,
  onReset,
  isCanvas,
}: {
  caption: string;
  onChange: (v: string) => void;
  onReset: () => void;
  isCanvas: boolean;
}) {
  const len = caption.length;
  const overPlatforms = PLATFORM_LIMITS.filter((p) => len > p.limit);
  const tightestOver = overPlatforms[0];
  const [preTrim, setPreTrim] = useState<{ caption: string; label: string } | null>(null);

  const applyTrim = (limit: number, label: string) => {
    setPreTrim({ caption, label });
    onChange(autoTrimCaption(caption, limit));
    toast.success(`Trimmed to fit ${label}`);
  };
  const undoTrim = () => {
    if (!preTrim) return;
    onChange(preTrim.caption);
    setPreTrim(null);
    toast.message("Restored original caption");
  };

  return (
    <div className="w-full max-w-[420px] flex flex-col gap-1.5 font-mono text-xs">
      <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-paper/60">
        <span>Caption preview · edit before posting</span>
        <div className="flex items-center gap-2">
          {preTrim && (
            <button
              onClick={undoTrim}
              className="text-[#1DB954] hover:brightness-125"
              title={`Restore text before trimming to ${preTrim.label}`}
            >
              ↶ Undo trim
            </button>
          )}
          <button
            onClick={() => {
              setPreTrim(null);
              onReset();
            }}
            className="text-paper/50 hover:text-paper"
            title="Reset to default"
          >
            Reset
          </button>
        </div>
      </div>
      <textarea
        value={caption}
        onChange={(e) => {
          setPreTrim(null);
          onChange(e.target.value);
        }}
        rows={isCanvas ? 5 : 4}
        className={`w-full bg-ink border text-paper px-2 py-2 text-[11px] focus:outline-none resize-y ${
          tightestOver ? "border-stamp focus:border-stamp" : "border-paper/30 focus:border-stamp"
        }`}
        aria-invalid={tightestOver ? true : undefined}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] uppercase tracking-widest">
        <span className="text-paper/60">{len} chars</span>
        {PLATFORM_LIMITS.map((p) => {
          const over = len > p.limit;
          return (
            <span key={p.label} className={over ? "text-stamp font-bold" : "text-paper/50"}>
              {p.label} {len}/{p.limit}
              {over ? " ⚠" : ""}
            </span>
          );
        })}
      </div>
      {tightestOver && (
        <div
          role="alert"
          className="border border-stamp bg-stamp/10 text-paper px-2.5 py-2 flex flex-col gap-1.5"
        >
          <div className="text-[10px] uppercase tracking-widest text-stamp font-bold">
            ⚠ Caption too long for {overPlatforms.map((p) => p.label).join(", ")}
          </div>
          <div className="text-[10px] text-paper/80 leading-relaxed normal-case tracking-normal">
            You're {len - tightestOver.limit} character
            {len - tightestOver.limit === 1 ? "" : "s"} over the{" "}
            <span className="font-bold">
              {tightestOver.label} {tightestOver.limit}
            </span>{" "}
            limit
            {tightestOver.label === "X"
              ? " — the post will be rejected"
              : " — the post will be truncated"}
            . Auto-trim shortens the quote at a word boundary and keeps the attribution &amp; link
            intact.
          </div>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {overPlatforms.map((p) => (
              <button
                key={p.label}
                onClick={() => applyTrim(p.limit, p.label)}
                className="border border-stamp text-stamp px-2 py-1 uppercase tracking-widest text-[9px] hover:bg-stamp hover:text-paper"
                title={`Trim to ${p.limit} characters`}
              >
                Auto-trim to fit {p.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

async function svgToPngDataUrl(svg: string, width: number, height: number): Promise<string> {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("svg load failed"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d ctx");
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}
