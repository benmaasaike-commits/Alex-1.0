import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  addReaderOnServer,
  addReadersOnServer,
  createInviteCodeOnServer,
  getAdminDataOnServer,
  removeReaderOnServer,
  resendReaderOtpOnServer,
  revokeInviteCodeOnServer,
} from "@/lib/admin.server";

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(({ context }) => getAdminDataOnServer(context.supabase, context.userId));

export const addReader = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        email: z.string().trim().email().max(255),
        note: z.string().trim().max(160).optional(),
      })
      .parse(data),
  )
  .handler(({ data, context }) => addReaderOnServer(context.supabase, context.userId, data));

export const addReaders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ emails: z.array(z.string().trim().email().max(255)).min(1).max(100) }).parse(data),
  )
  .handler(({ data, context }) =>
    addReadersOnServer(context.supabase, context.userId, data.emails),
  );

export const removeReader = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().min(1) }).parse(data))
  .handler(({ data, context }) => removeReaderOnServer(context.supabase, context.userId, data.id));

export const resendReaderOtp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ email: z.string().trim().email() }).parse(data))
  .handler(({ data, context }) =>
    resendReaderOtpOnServer(context.supabase, context.userId, data.email),
  );

export const createInviteCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        label: z.string().trim().max(120).optional(),
        expiresInDays: z.number().int().min(1).max(90),
      })
      .parse(data),
  )
  .handler(({ data, context }) => createInviteCodeOnServer(context.supabase, context.userId, data));

export const revokeInviteCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().min(1) }).parse(data))
  .handler(({ data, context }) =>
    revokeInviteCodeOnServer(context.supabase, context.userId, data.id),
  );
