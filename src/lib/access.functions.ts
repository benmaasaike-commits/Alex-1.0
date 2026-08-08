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
  .inputValidator((data: unknown) =>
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
  .inputValidator((data: unknown) =>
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
