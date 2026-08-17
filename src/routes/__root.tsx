import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  redirect,
} from "@tanstack/react-router";
import { getRequest } from "@tanstack/react-start/server";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AccessGate } from "@/components/security/AccessGate";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 paper-texture">
      <div className="max-w-md text-center font-mono">
        <h1 className="font-typewriter text-7xl text-stamp">404</h1>
        <h2 className="mt-4 text-sm uppercase tracking-widest text-foreground">
          Document not found in archive
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          This case file has been removed, redacted, or was never filed.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center border border-foreground/40 px-4 py-2 text-xs uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors"
          >
            Return to Archive
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 paper-texture">
      <div className="max-w-md text-center font-mono">
        <h1 className="font-typewriter text-xl uppercase tracking-tight text-foreground">
          Transmission interrupted
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          The bureau's servers dropped this file mid-retrieval.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center border border-foreground/40 px-4 py-2 text-xs uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors"
          >
            Retry retrieval
          </button>
          <a
            href="/"
            className="inline-flex items-center border border-foreground/20 px-4 py-2 text-xs uppercase tracking-widest hover:bg-foreground/10 transition-colors"
          >
            Return to archive
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  auth?: { isAuthenticated: boolean };
}>()({
  beforeLoad: async ({ location }) => {
    const routeIsPublic =
      location.pathname === "/" ||
      location.pathname.startsWith("/auth") ||
      location.pathname.startsWith("/admin") ||
      location.pathname.startsWith("/.lovable") ||
      location.pathname.startsWith("/.mcp") ||
      location.pathname.startsWith("/.well-known") ||
      location.pathname.startsWith("/api");

    let hasServerSession = false;

    try {
      const request = getRequest();
      const headers = request?.headers ? new Headers(request.headers as HeadersInit) : new Headers();
      const authHeader = headers.get("authorization") ?? "";
      const cookieHeader = headers.get("cookie") ?? "";

      hasServerSession =
        authHeader.startsWith("Bearer ") ||
        /(?:^|;\s*)(?:sb-|otp_access_until|admin_token)=/i.test(cookieHeader);
    } catch {
      hasServerSession = false;
    }

    if (typeof window === "undefined" && !routeIsPublic && !hasServerSession) {
      throw redirect({
        to: "/auth",
        search: { next: location.pathname + location.searchStr },
      });
    }

    return {
      auth: {
        isAuthenticated: hasServerSession || routeIsPublic,
      },
    };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "The Library — SPOOK & Under Blue Skies" },
      {
        name: "description",
        content:
          "Two books, one reader: SPOOK, a horror anthology filed as a recovered archive, and Under Blue Skies, a collection of love stories.",
      },
      { name: "author", content: "The Library" },
      { name: "theme-color", content: "#1c1c1c" },
      { property: "og:title", content: "The Library — SPOOK & Under Blue Skies" },
      {
        property: "og:description",
        content:
          "Read two collections in one place, keep your place across devices, and save the lines that stay with you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Special+Elite&family=JetBrains+Mono:wght@400;500;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap",
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.startsWith("?/")) {
      const redirectPath = window.location.search.slice(2).replace(/~and~/g, "&");
      window.history.replaceState(
        null,
        "",
        window.location.pathname.replace(/\/$/, "") + "/" + redirectPath + window.location.hash,
      );
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AccessGate>
        <Outlet />
      </AccessGate>

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: "#1c1c1c",
            color: "#e8e4db",
            border: "1px solid rgba(232,228,219,0.2)",
            fontFamily: "'Courier Prime', monospace",
            fontSize: "12px",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            borderRadius: 0,
          },
        }}
      />
    </QueryClientProvider>
  );
}
