import { db, auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut as fbSignOut } from "firebase/auth";
import { collection, getDocs, doc, deleteDoc } from "firebase/firestore";

export { auth, db };

interface WhereClause {
  field: string;
  val: unknown;
}

export const supabase = {
  from(tableName: string) {
    const whereClauses: WhereClause[] = [];
    return {
      select(_fields?: string) {
        return this;
      },
      order(_field: string, _opts?: { ascending?: boolean }) {
        return this;
      },
      eq(field: string, val: unknown) {
        whereClauses.push({ field, val });
        return this;
      },
      async then(
        resolve: (res: { data: Record<string, unknown>[] | null; error: unknown }) => void,
      ) {
        try {
          const colRef = collection(db, tableName);
          const snap = await getDocs(colRef);
          let items: Record<string, unknown>[] = [];
          snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
          for (const wc of whereClauses) {
            items = items.filter((i) => i[wc.field] === wc.val);
          }
          resolve({ data: items, error: null });
        } catch (error) {
          resolve({ data: null, error });
        }
      },
      delete() {
        return {
          eq: async (field: string, val: unknown) => {
            if (field === "id") {
              try {
                await deleteDoc(doc(db, tableName, String(val)));
                return { error: null };
              } catch (error) {
                return { error };
              }
            }
            return { error: null };
          },
        };
      },
    };
  },
  auth: {
    async getSession() {
      const u = auth.currentUser;
      if (!u) return { data: { session: null }, error: null };
      const token =
        typeof u?.getIdToken === "function"
          ? await u.getIdToken().catch(() => "firebase-token")
          : "firebase-token";
      return {
        data: {
          session: {
            access_token: token,
            user: { id: u.uid, email: u.email ?? null },
          },
        },
        error: null,
      };
    },
    async getUser() {
      const u = auth.currentUser;
      if (!u) return { data: { user: null }, error: null };
      return {
        data: {
          user: { id: u.uid, email: u.email ?? null },
        },
        error: null,
      };
    },
    onAuthStateChange(
      callback: (
        event: string,
        session: { access_token: string; user: { id: string; email: string | null } } | null,
      ) => void,
    ) {
      const unsubscribe = onAuthStateChanged(auth, async (u) => {
        if (u) {
          const token =
            typeof u?.getIdToken === "function"
              ? await u.getIdToken().catch(() => "firebase-token")
              : "firebase-token";
          callback("SIGNED_IN", {
            access_token: token,
            user: { id: u.uid, email: u.email ?? null },
          });
        } else {
          callback("SIGNED_OUT", null);
        }
      });
      return {
        data: {
          subscription: {
            unsubscribe,
          },
        },
      };
    },
    async signOut() {
      await fbSignOut(auth);
      return { error: null };
    },
    async signInWithOtp() {
      return { data: {}, error: null };
    },
    async verifyOtp() {
      return { data: {}, error: null };
    },
  },
};
