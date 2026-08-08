import { db, auth } from "@/lib/firebase";
import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";
import type { BookId } from "@/lib/books";

export interface Collection {
  id: string;
  book_id: string;
  name: string;
}

export const SUGGESTED_COLLECTIONS = ["Favorites", "Quotes"];

export async function currentUserId(): Promise<string | null> {
  return auth.currentUser?.uid ?? null;
}

/** All collections for the signed-in reader; optionally scoped to one book. */
export async function listCollections(bookId?: BookId): Promise<Collection[]> {
  const uid = await currentUserId();
  if (!uid) return [];

  const colRef = collection(db, "collections");
  const q = bookId
    ? query(colRef, where("user_id", "==", uid), where("book_id", "==", bookId))
    : query(colRef, where("user_id", "==", uid));

  const snap = await getDocs(q);
  const items: Collection[] = [];
  snap.forEach((d) => {
    const data = d.data();
    items.push({
      id: d.id,
      book_id: data.book_id,
      name: data.name,
    });
  });
  items.sort((a, b) => a.name.localeCompare(b.name));
  return items;
}

export async function createCollection(bookId: BookId, name: string): Promise<Collection> {
  const uid = await currentUserId();
  if (!uid) throw new Error("Sign in to create collections");
  const colRef = collection(db, "collections");
  const docRef = await addDoc(colRef, {
    user_id: uid,
    book_id: bookId,
    name: name.trim(),
    created_at: new Date().toISOString(),
  });
  return {
    id: docRef.id,
    book_id: bookId,
    name: name.trim(),
  };
}

/** Find an existing collection by name (case-insensitive) or create it. */
export async function ensureCollection(bookId: BookId, name: string): Promise<Collection> {
  const existing = await listCollections(bookId);
  const hit = existing.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
  return hit ?? createCollection(bookId, name);
}

export async function renameCollection(id: string, name: string) {
  const docRef = doc(db, "collections", id);
  await updateDoc(docRef, { name: name.trim() });
}

export async function deleteCollection(id: string) {
  const docRef = doc(db, "collections", id);
  await deleteDoc(docRef);
}

export async function moveHighlight(highlightId: string, collectionId: string | null) {
  const docRef = doc(db, "highlights", highlightId);
  await updateDoc(docRef, { collection_id: collectionId });
}

/** Save a highlight, optionally filed straight into a collection. */
export async function saveHighlight(args: {
  bookId: BookId;
  storyId: number;
  pageNumber: number;
  quote: string;
  collectionId?: string | null;
}) {
  const uid = await currentUserId();
  if (!uid) throw new Error("not-signed-in");
  const colRef = collection(db, "highlights");
  await addDoc(colRef, {
    user_id: uid,
    book_id: args.bookId,
    story_id: args.storyId,
    page_number: args.pageNumber,
    quote: args.quote,
    collection_id: args.collectionId ?? null,
    created_at: new Date().toISOString(),
  });
}
