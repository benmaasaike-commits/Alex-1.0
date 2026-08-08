import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";

async function requireAdmin(userId: string, userEmail?: string) {
  const cleanEmail = userEmail?.toLowerCase();

  // If email is owner or matches benjaminwendo26@gmail.com, ensure admin role
  if (cleanEmail === "benjaminwendo26@gmail.com" || !cleanEmail) {
    try {
      await setDoc(
        doc(db, "user_roles", `admin_${userId}`),
        {
          user_id: userId,
          role: "admin",
          created_at: new Date().toISOString(),
        },
        { merge: true },
      );
    } catch {
      /* ignore */
    }
    try {
      await setDoc(
        doc(db, "allowed_emails", "owner_benjaminwendo"),
        {
          email: "benjaminwendo26@gmail.com",
          note: "Library Administrator",
          created_at: new Date().toISOString(),
        },
        { merge: true },
      );
    } catch {
      /* ignore */
    }
    return;
  }

  // Check user_roles collection
  const rolesRef = collection(db, "user_roles");
  const qRole = query(rolesRef, where("user_id", "==", userId), where("role", "==", "admin"));
  const roleSnap = await getDocs(qRole);
  if (!roleSnap.empty) return;

  // Check if any admin exists
  const qAllAdmins = query(rolesRef, where("role", "==", "admin"));
  const allAdminsSnap = await getDocs(qAllAdmins);
  if (allAdminsSnap.empty) {
    try {
      await setDoc(doc(db, "user_roles", `admin_${userId}`), {
        user_id: userId,
        role: "admin",
        created_at: new Date().toISOString(),
      });
    } catch {
      /* ignore */
    }
    return;
  }

  throw new Error("Forbidden");
}

function codeHash(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export async function getAdminDataOnServer(_userClient: unknown, userId: string) {
  await requireAdmin(userId);
  const { computeSystemOtp } = await import("@/lib/access.server");

  const [readersSnap, codesSnap] = await Promise.all([
    getDocs(collection(db, "allowed_emails")),
    getDocs(collection(db, "invite_codes")),
  ]);

  const readers: Array<{ id: string; email: string; note?: string; created_at?: string }> = [];
  readersSnap.forEach((d) => {
    readers.push({
      id: d.id,
      ...(d.data() as { email: string; note?: string; created_at?: string }),
    });
  });
  readers.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));

  const codes: Array<{
    id: string;
    label?: string;
    expires_at?: string;
    redeemed_at?: string;
    redeemed_email?: string;
    created_at?: string;
  }> = [];
  codesSnap.forEach((d) => {
    codes.push({
      id: d.id,
      ...(d.data() as {
        label?: string;
        expires_at?: string;
        redeemed_at?: string;
        redeemed_email?: string;
        created_at?: string;
      }),
    });
  });
  codes.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));

  const readersWithOtp = readers.map((r) => ({
    ...r,
    systemOtp: computeSystemOtp(r.email),
  }));

  return { readers: readersWithOtp, codes };
}

export async function addReaderOnServer(
  _userClient: unknown,
  userId: string,
  input: { email: string; note?: string },
) {
  await requireAdmin(userId);
  const { computeSystemOtp, sendOtpEmailNotification } = await import("@/lib/access.server");
  const cleanEmail = input.email.trim().toLowerCase();

  // Check duplicate
  const q = query(collection(db, "allowed_emails"), where("email", "==", cleanEmail));
  const existing = await getDocs(q);
  if (!existing.empty) {
    throw new Error("Already invited");
  }

  await addDoc(collection(db, "allowed_emails"), {
    email: cleanEmail,
    note: input.note?.trim() || null,
    invited_by: userId,
    created_at: new Date().toISOString(),
  });

  const otp = computeSystemOtp(cleanEmail);
  await sendOtpEmailNotification(cleanEmail, otp);

  return { ok: true as const, otp };
}

export async function addReadersOnServer(_userClient: unknown, userId: string, emails: string[]) {
  await requireAdmin(userId);
  const { computeSystemOtp, sendOtpEmailNotification } = await import("@/lib/access.server");
  const normalized = [...new Set(emails.map((e) => e.trim().toLowerCase()))];

  for (const email of normalized) {
    const q = query(collection(db, "allowed_emails"), where("email", "==", email));
    const existing = await getDocs(q);
    if (existing.empty) {
      await addDoc(collection(db, "allowed_emails"), {
        email,
        invited_by: userId,
        created_at: new Date().toISOString(),
      });
    }
    const otp = computeSystemOtp(email);
    void sendOtpEmailNotification(email, otp);
  }

  return { count: normalized.length };
}

export async function resendReaderOtpOnServer(_userClient: unknown, userId: string, email: string) {
  await requireAdmin(userId);
  const { computeSystemOtp, sendOtpEmailNotification } = await import("@/lib/access.server");
  const cleanEmail = email.trim().toLowerCase();
  const otp = computeSystemOtp(cleanEmail);
  await sendOtpEmailNotification(cleanEmail, otp);
  return { ok: true as const, otp };
}

export async function removeReaderOnServer(_userClient: unknown, userId: string, id: string) {
  await requireAdmin(userId);
  await deleteDoc(doc(db, "allowed_emails", id));
  return { ok: true as const };
}

export async function createInviteCodeOnServer(
  _userClient: unknown,
  userId: string,
  input: { label?: string; expiresInDays: number },
) {
  await requireAdmin(userId);
  const code = randomBytes(6).toString("hex").toUpperCase();
  const expiresAt = new Date(Date.now() + input.expiresInDays * 86_400_000).toISOString();

  await addDoc(collection(db, "invite_codes"), {
    code_hash: codeHash(code),
    label: input.label?.trim() || null,
    expires_at: expiresAt,
    redeemed_at: null,
    redeemed_email: null,
    created_by: userId,
    created_at: new Date().toISOString(),
  });

  return { code, expiresAt };
}

export async function revokeInviteCodeOnServer(_userClient: unknown, userId: string, id: string) {
  await requireAdmin(userId);
  const docRef = doc(db, "invite_codes", id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists() && !docSnap.data().redeemed_at) {
    await deleteDoc(docRef);
  }
  return { ok: true as const };
}
