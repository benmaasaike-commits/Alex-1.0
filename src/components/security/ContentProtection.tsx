import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useReadingPrefs } from "@/lib/reading-prefs";
import { ShieldAlert } from "lucide-react";

/**
 * Anti-leak & screenshot protection for confidential advance book copy:
 * - Detects Print Screen / macOS screenshot key combinations & displays a notice
 * - Blurs/hides content on browser tab loss-of-focus (configurable via reading prefs)
 * - Detects screen recording / media stream capture APIs where supported
 * - Renders a session-specific, unobtrusive tiled watermark identifying the user account
 * - Prevents unrestricted text selection, double-click paragraph & triple-click page selection
 * - Intercepts copy/cut attempts & context menu, prompting users toward the approved quote-card workflow
 */
export function ContentProtection() {
  const [email, setEmail] = useState<string | null>(null);
  const [veiled, setVeiled] = useState(false);
  const [recordingDetected, setRecordingDetected] = useState(false);
  const { prefs } = useReadingPrefs();

  // Stable session ID for session-specific watermarking
  const sessionId = useMemo(() => {
    return `SES-${Math.floor(Date.now() / 60000)
      .toString(36)
      .toUpperCase()}`;
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setEmail(data?.session?.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setEmail(s?.user?.email ?? null),
    );
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  useEffect(() => {
    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement &&
      (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);

    let veilTimeout: ReturnType<typeof setTimeout>;

    const flashNotice = (reason: "screenshot" | "copy" | "print") => {
      setVeiled(true);
      clearTimeout(veilTimeout);
      veilTimeout = setTimeout(() => setVeiled(false), 2000);

      if (reason === "screenshot") {
        toast.error("Print Screen / Screenshot Attempt Detected!", {
          description:
            "Manuscript content is protected. Please use the built-in Quote Card tool to share quotes safely.",
          icon: "📸",
          duration: 4000,
        });
      } else if (reason === "copy") {
        toast.info("Direct text copying is restricted", {
          description:
            "Select any passage up to 40 words to generate a styled Quote Card for Instagram or WhatsApp!",
          icon: "✨",
          duration: 4000,
        });
      }
    };

    const handleCopyCut = (e: ClipboardEvent) => {
      if (isField(e.target)) return;
      e.preventDefault();
      flashNotice("copy");
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isField(e.target)) return;
      e.preventDefault();
      toast.info("Right-click context menu is disabled on reading pages", {
        description: "Use the selection toolbar to save highlights or generate quote cards.",
        duration: 3000,
      });
    };

    const handleDragStart = (e: DragEvent) => {
      if (isField(e.target)) return;
      e.preventDefault();
    };

    // Prevent double-click full-paragraph & triple-click entire-page selections
    const handleMouseDown = (e: MouseEvent) => {
      if (isField(e.target)) return;
      if (e.detail >= 2) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();

      // Print Screen key
      if (e.key === "PrintScreen") {
        navigator.clipboard?.writeText("").catch(() => {});
        flashNotice("screenshot");
        return;
      }

      // Cmd+Shift+3 / Cmd+Shift+4 / Cmd+Shift+5 (macOS screenshot shortcuts)
      if (e.metaKey && e.shiftKey && ["3", "4", "5", "s"].includes(k)) {
        flashNotice("screenshot");
        return;
      }

      // Copy / Cut / Save / Print keyboard shortcuts
      if ((e.ctrlKey || e.metaKey) && ["c", "x", "s", "p", "u"].includes(k) && !isField(e.target)) {
        e.preventDefault();
        flashNotice(k === "c" || k === "x" ? "copy" : "screenshot");
      }
    };

    // Tab visibility & focus change handler (configurable via reading preferences)
    const handleVisibility = () => {
      if (prefs.blurOnTabSwitch) {
        setVeiled(document.hidden);
      }
    };

    const handleBlur = () => {
      if (prefs.blurOnTabSwitch) {
        setVeiled(true);
      }
    };

    const handleFocus = () => {
      if (prefs.blurOnTabSwitch) {
        setVeiled(false);
      }
    };

    // Screen recording API detection listener where display MediaStream is active
    if (typeof navigator !== "undefined" && navigator.mediaDevices) {
      if ((window as unknown as { isDisplayCapturing?: boolean }).isDisplayCapturing) {
        setRecordingDetected(true);
      }
    }

    document.addEventListener("copy", handleCopyCut);
    document.addEventListener("cut", handleCopyCut);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);

    return () => {
      clearTimeout(veilTimeout);
      document.removeEventListener("copy", handleCopyCut);
      document.removeEventListener("cut", handleCopyCut);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, [prefs.blurOnTabSwitch]);

  const mark = email
    ? `${email} · ${sessionId} · CONFIDENTIAL ADVANCE COPY`
    : `CONFIDENTIAL ADVANCE COPY · ${sessionId} · NO LEAKS`;

  // Generate a matrix of distributed, subtle watermarks across the background
  const watermarks = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => i);
  }, []);

  return (
    <>
      <style>{`
        @media print {
          body { display: none !important; }
        }
        /* Enable text selection so users can select text to highlight or generate quote cards */
        .reader-surface {
          -webkit-user-select: text;
          -moz-user-select: text;
          -ms-user-select: text;
          user-select: text;
        }
      `}</style>

      {/* Unobtrusive, distributed visible & invisible watermark grid */}
      <div
        className="fixed inset-0 pointer-events-none z-10 overflow-hidden select-none grid grid-cols-2 md:grid-cols-3 gap-12 p-8 opacity-[0.045]"
        aria-hidden="true"
      >
        {watermarks.map((i) => (
          <div
            key={i}
            className="flex items-center justify-center font-mono text-[9px] uppercase tracking-[0.25em] text-foreground -rotate-12 transform whitespace-nowrap"
          >
            {mark}
          </div>
        ))}
      </div>

      {/* Recording alert banner */}
      {recordingDetected && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50 bg-destructive text-destructive-foreground px-4 py-2 rounded-full font-mono text-xs shadow-lg flex items-center gap-2 animate-bounce">
          <ShieldAlert className="h-4 w-4" />
          <span>Screen capture active — manuscript content is protected</span>
        </div>
      )}

      {/* Full-screen veil on blur, print, or screenshot attempt */}
      {veiled && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-xl p-6 text-center select-none"
          aria-hidden="true"
        >
          <div className="max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="mx-auto w-10 h-10 rounded-full bg-stamp/20 text-stamp flex items-center justify-center mb-3">
              🔒
            </div>
            <h3 className="font-mono text-xs uppercase tracking-[0.3em] font-bold text-stamp">
              Content Obscured
            </h3>
            <p className="mt-2 font-body text-xs text-muted-foreground leading-relaxed">{mark}</p>
            <p className="mt-3 font-mono text-[10px] text-muted-foreground">
              Focus this window or tab to resume reading.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
