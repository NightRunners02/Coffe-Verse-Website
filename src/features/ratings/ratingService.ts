import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { Review } from "../../types";

const clip = (val: string | undefined, max: number, fallback = ""): string =>
  (val ?? fallback).toString().trim().slice(0, max);

const safeId = (raw: string): string =>
  raw.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120) || `rev-${Date.now()}`;

function parseTimestampIso(val: unknown): string {
  if (typeof val === "string" && val) return val;
  if (val && typeof (val as Timestamp).toDate === "function") {
    try {
      return (val as Timestamp).toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  return new Date().toISOString();
}

export function subscribePublicReviews(onReviews: (reviews: Review[]) => void): Unsubscribe {
  const qRef = query(
    collection(db, "reviews"),
    orderBy("createdAt", "desc"),
    limit(80)
  );

  return onSnapshot(
    qRef,
    (snap) => {
      const items: Review[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const userName = String(data.userName || "Pencinta Kopi");
        const replyComment = data.adminReplyComment ? String(data.adminReplyComment) : "";
        return {
          id: d.id,
          productId: String(data.productId || "store-overall"),
          productName: data.productName ? String(data.productName) : undefined,
          userId: String(data.userId || "guest"),
          userName,
          userAvatar:
            String(data.userAvatar || "") ||
            `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(userName)}`,
          rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
          comment: String(data.comment || ""),
          createdAt: parseTimestampIso(data.createdAt),
          helpfulVotes: Math.max(0, Number(data.helpfulVotes) || 0),
          ...(replyComment
            ? {
                adminReply: {
                  comment: replyComment,
                  repliedAt: String(data.adminReplyAt || parseTimestampIso(data.updatedAt)),
                  authorName: data.adminReplyAuthor ? String(data.adminReplyAuthor) : "Barista Admin CoffeeVerse",
                },
              }
            : {}),
        };
      });
      onReviews(items);
    },
    (err) => {
      console.warn("Reviews realtime snapshot warning:", err);
    }
  );
}

export async function createReviewInFirestore(review: Review): Promise<void> {
  const reviewId = safeId(review.id);
  const authUid = auth.currentUser?.uid ? safeId(auth.currentUser.uid) : null;
  const userId = authUid || "guest";

  const payload: Record<string, unknown> = {
    productId: safeId(review.productId || "store-overall"),
    productName: clip(review.productName || "CoffeeVerse Store", 160, "CoffeeVerse Store"),
    userId,
    userName: clip(review.userName || "Pencinta Kopi", 120, "Pencinta Kopi"),
    rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5))),
    comment: clip(review.comment, 1500, "Kopi yang nikmat."),
    helpfulVotes: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (review.userAvatar) {
    payload.userAvatar = clip(review.userAvatar, 600);
  }

  try {
    await setDoc(doc(db, "reviews", reviewId), payload);
  } catch (err) {
    console.warn("Review Firestore write skipped:", err);
  }
}

export async function replyToReviewInFirestore(
  reviewId: string,
  replyText: string,
  authorName = "Admin CoffeeVerse"
): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const id = safeId(reviewId);
  const ref = doc(db, "reviews", id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    await updateDoc(ref, {
      adminReplyComment: clip(replyText, 1500),
      adminReplyAt: new Date().toISOString(),
      adminReplyAuthor: clip(authorName, 120, "Admin CoffeeVerse"),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn("Admin reply Firestore update warning:", err);
  }
}

export async function incrementReviewHelpfulInFirestore(
  reviewId: string,
  currentVotes: number
): Promise<void> {
  const id = safeId(reviewId);
  const ref = doc(db, "reviews", id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const serverVotes = Number(snap.data()?.helpfulVotes ?? currentVotes) || 0;
    await updateDoc(ref, {
      helpfulVotes: serverVotes + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn("Helpful vote Firestore update skipped:", err);
  }
}

export async function deleteReviewInFirestore(reviewId: string): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  try {
    await deleteDoc(doc(db, "reviews", safeId(reviewId)));
  } catch (err) {
    console.warn("Delete review Firestore warning:", err);
  }
}
