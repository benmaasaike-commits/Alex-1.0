import { useEffect } from "react";
import { db, auth } from "@/lib/firebase";
import { doc, setDoc, getDocs, collection, query, where } from "firebase/firestore";
import type { BookId } from "@/lib/books";

export interface Position {
  storyId: number;
  pageNumber: number;
}

const key = (bookId: BookId) => `reader:progress:${bookId}`;

export function readLocalProgress(bookId: BookId): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(key(bookId)) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

export function readLocalLast(bookId: BookId): Position | null {
  try {
    const raw = localStorage.getItem(`${key(bookId)}:last`);
    return raw ? (JSON.parse(raw) as Position) : null;
  } catch {
    return null;
  }
}

/** Persist locally, and to the cloud when signed in. */
export async function saveProgress(bookId: BookId, storyId: number, pageNumber: number) {
  try {
    const map = readLocalProgress(bookId);
    map[String(storyId)] = pageNumber;
    localStorage.setItem(key(bookId), JSON.stringify(map));
    localStorage.setItem(`${key(bookId)}:last`, JSON.stringify({ storyId, pageNumber }));
  } catch (e) {
    console.error("Local storage progress save failed", e);
  }

  const uid = auth.currentUser?.uid;
  if (!uid) return;

  try {
    const docId = `${uid}_${bookId}_${storyId}`;
    const docRef = doc(db, "reading_progress", docId);
    await setDoc(
      docRef,
      {
        user_id: uid,
        book_id: bookId,
        story_id: storyId,
        page_number: pageNumber,
        updated_at: new Date().toISOString(),
      },
      { merge: true },
    );
  } catch (error) {
    console.error("progress sync failed", error);
  }
}

/** Fire-and-forget progress sync for the currently open page. */
export function useTrackProgress(bookId: BookId, storyId: number, pageNumber: number) {
  useEffect(() => {
    void saveProgress(bookId, storyId, pageNumber);
  }, [bookId, storyId, pageNumber]);
}

/** Furthest-read position: cloud when signed in, otherwise local. */
export async function loadResumePosition(bookId: BookId): Promise<Position | null> {
  const uid = auth.currentUser?.uid;
  if (uid) {
    try {
      const colRef = collection(db, "reading_progress");
      const q = query(colRef, where("user_id", "==", uid), where("book_id", "==", bookId));
      const snap = await getDocs(q);
      let latest: { story_id: number; page_number: number; updated_at: string } | null = null;
      snap.forEach((d) => {
        const data = d.data() as { story_id: number; page_number: number; updated_at: string };
        if (!latest || (data.updated_at && data.updated_at > latest.updated_at)) {
          latest = data;
        }
      });
      if (latest) {
        return {
          storyId: (latest as { story_id: number }).story_id,
          pageNumber: (latest as { page_number: number }).page_number,
        };
      }
    } catch {
      /* ignore */
    }
  }
  return readLocalLast(bookId);
}
