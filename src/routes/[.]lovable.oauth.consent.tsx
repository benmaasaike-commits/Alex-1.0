import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type AuthorizationDetails = {
  client?: { name?: string } | null;
  redirect_url?: string | null;
  redirect_to?: string | null;
  scope?: string | null;
};

type OAuthNamespace = {
  getAuthorizationDetails: (
    id: string,
  ) => Promise<{ data: AuthorizationDetails | null; error: { message: string } | null }>;
  approveAuthorization: (
    id: string,
  ) => Promise<{ data: AuthorizationDetails | null; error: { message: string } | null }>;
  denyAuthorization: (
    id: string,
  ) => Promise<{ data: AuthorizationDetails | null; error: { message: string } | null }>;
};

export function oauth(): OAuthNamespace {
  const ns = (supabase.auth as unknown as { oauth?: Partial<OAuthNamespace> }).oauth;
  if (!ns || typeof ns.getAuthorizationDetails !== "function") {
    return {
      getAuthorizationDetails: async () => ({
        data: null,
        error: { message: "OAuth is not configured or enabled on this authentication client." },
      }),
      approveAuthorization: async () => ({
        data: null,
        error: { message: "OAuth is not configured or enabled on this authentication client." },
      }),
      denyAuthorization: async () => ({
        data: null,
        error: { message: "OAuth is not configured or enabled on this authentication client." },
      }),
    };
  }
  return ns as OAuthNamespace;
}

export const Route = createFileRoute("/.lovable/oauth/consent")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({
    authorization_id: typeof s.authorization_id === "string" ? s.authorization_id : "",
  }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("Missing authorization_id");
    const { data } = await supabase.auth.getSession();
    const next = location.pathname + location.searchStr;
    if (!data.session) {
      throw redirect({ to: "/auth", search: { next } });
    }
  },
  loader: async ({ search, location }) => {
    const authorizationId =
      (search as { authorization_id?: string })?.authorization_id ||
      new URLSearchParams(location?.searchStr || "").get("authorization_id") ||
      "";
    if (!authorizationId) throw new Error("Missing authorization_id");
    const { data, error } = await oauth().getAuthorizationDetails(authorizationId);
    if (error) throw error;
    const immediate = data?.redirect_url ?? data?.redirect_to;
    if (immediate && !data?.client) throw redirect({ href: immediate });
    return data;
  },
  component: Consent,
  errorComponent: ({ error }) => (
    <main className="min-h-screen bg-background paper-texture flex items-center justify-center px-4">
      <div className="max-w-md text-center font-mono">
        <h1 className="font-typewriter text-xl uppercase tracking-tight text-foreground">
          Authorization unavailable
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          {String((error as Error)?.message ?? error)}
        </p>
      </div>
    </main>
  ),
});

function Consent() {
  const details = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    const { data, error } = approve
      ? await oauth().approveAuthorization(authorization_id)
      : await oauth().denyAuthorization(authorization_id);
    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) {
      setBusy(false);
      setError("No redirect returned by the authorization server.");
      return;
    }
    window.location.href = target;
  }

  const clientName = details?.client?.name ?? "an external client";

  return (
    <main className="min-h-screen bg-background paper-texture flex items-center justify-center px-4">
      <div className="scanline fixed inset-0 pointer-events-none opacity-40 z-10" />
      <div className="relative w-full max-w-md border-2 border-foreground/70 bg-paper p-8 shadow-[6px_6px_0_rgba(28,28,28,0.15)]">
        <div className="border-b border-foreground/25 pb-4 mb-6">
          <div className="text-[10px] uppercase tracking-widest text-stamp font-bold">
            Form C-7 · External Access
          </div>
          <h1 className="font-typewriter text-2xl text-foreground mt-1">Connect {clientName}</h1>
        </div>
        <p className="text-xs text-foreground/80 font-mono leading-relaxed">
          This lets <span className="font-bold">{clientName}</span> use the SPOOK Archive tools as
          you — read your saved highlights and reading progress. It does not bypass this app's
          access rules.
        </p>
        {error && (
          <p role="alert" className="mt-4 text-[11px] text-stamp uppercase tracking-widest">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={() => decide(true)}
            disabled={busy}
            className="w-full bg-foreground text-background py-3 text-xs uppercase tracking-[0.25em] hover:bg-stamp transition-colors disabled:opacity-50"
          >
            {busy ? "Processing…" : "Approve access"}
          </button>
          <button
            onClick={() => decide(false)}
            disabled={busy}
            className="w-full border border-foreground/40 py-3 text-xs uppercase tracking-[0.25em] hover:bg-foreground/10 transition-colors disabled:opacity-50"
          >
            Deny
          </button>
        </div>
      </div>
    </main>
  );
}
