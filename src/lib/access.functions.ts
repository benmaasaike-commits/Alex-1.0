import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  claimFirstAdminOnServer,
  requestAccessCodeOnServer,
  verifySystemOtpOnServer,
} from "@/lib/access.server";

/**
 * Invite-only gate: only emails on the allow list may receive a sign-in code.
 * Creates the auth user up front so the client can request an OTP with
 * `shouldCreateUser: false` — anyone not on the list simply has no account.
 */
export const requestAccessCode = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        email: z.string().trim().email().max(255),
        inviteCode: z.string().trim().max(32).optional(),
      })
      .parse(data),
  )
  .handler(({ data }) => requestAccessCodeOnServer(data));

/**
 * Verify system-generated OTP for 30-day preselected audience sign-in.
 */
export const verifySystemOtp = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        email: z.string().trim().email().max(255),
        code: z.string().trim().min(1).max(32),
      })
      .parse(data),
  )
  .handler(({ data }) => verifySystemOtpOnServer(data));

/**
 * Grants the very first signed-in reader the admin role, so the invite list
 * has an owner. Does nothing once an admin exists.
 */
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(({ context }) => claimFirstAdminOnServer(context.userId));

/**
 * Checks server session state safely during SSR route loading.
 */
export const checkServerSession = createServerFn({ method: "GET" }).handler(async () => {
  const { getRequest } = await import("@tanstack/react-start/server");
  try {
    const request = getRequest();
    const headers = request?.headers ? new Headers(request.headers as HeadersInit) : new Headers();
    const authHeader = headers.get("authorization") ?? "";
    const cookieHeader = headers.get("cookie") ?? "";

    const hasServerSession =
      authHeader.startsWith("Bearer ") ||
      /(?:^|;\s*)(?:sb-|otp_access_until|admin_token)=/i.test(cookieHeader);
    return { hasServerSession };
  } catch {
    return { hasServerSession: false };
  }
});
