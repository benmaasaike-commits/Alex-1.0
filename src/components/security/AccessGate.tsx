import { useEffect, useState, useLayoutEffect, type ReactNode } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { ContentProtection } from "@/components/security/ContentProtection";

const PUBLIC_PREFIXES = ["/auth", "/admin", "/.lovable", "/.mcp", "/.well-known", "/api"];

/**
 * Sign-in first: every reading surface is behind the invite gate.
 * Unauthenticated visitors are sent to /auth with a return path.
 * Defers client-side auth checks until after hydration to prevent mismatch.
 */
export function AccessGate({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"checking" | "in" | "out">("checking");
  const [hasHydrated, setHasHydrated] = useState(false);

  const isPublic = PUBLIC_PREFIXES.some((p) => location.pathname.startsWith(p));

  useLayoutEffect(() => {
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;

    const checkLocalAccess = () => {
      if (typeof window === "undefined") return false;
      const until = Number(localStorage.getItem("otp_access_until") ?? 0);
      return until > Date.now();
    };

    if (checkLocalAccess()) {
      setStatus("in");
      return;
    }
    supabase.auth
      .getSession()
      .then(({ data }) => setStatus(data?.session || checkLocalAccess() ? "in" : "out"))
      .catch(() => setStatus(checkLocalAccess() ? "in" : "out"));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setStatus(s || checkLocalAccess() ? "in" : "out"),
    );
    return () => sub?.subscription?.unsubscribe?.();
  }, [hasHydrated]);

  useEffect(() => {
    if (status === "out" && !isPublic) {
      void navigate({
        to: "/auth",
        search: { next: location.pathname + location.searchStr },
        replace: true,
      });
    }
  }, [status, isPublic, location.pathname, location.searchStr, navigate]);

  if (isPublic) return <>{children}</>;

  if (status !== "in") {
    return (
      <div className="theme-blue-skies flex min-h-screen items-center justify-center sky-wash">
        <p className="font-body text-xs uppercase tracking-[0.3em] text-muted-foreground">
          Checking your invitation…
        </p>
      </div>
    );
  }

  return (
    <>
      {children}
      <ContentProtection />
    </>
  );
}
