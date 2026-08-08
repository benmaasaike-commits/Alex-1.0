import { db, auth } from "@/lib/firebase";

export { db, auth };

export const supabaseAdmin = {
  db,
  auth,
};
