import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { User as FirebaseUser } from "firebase/auth";
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from "../lib/firebase";
import {
  BlogPost,
  CmsStore,
  Coupon,
  FaqItem,
  OurStoryEvent,
  Product,
  UserProfile,
} from "../types";

// Sanitize helpers aligned with firebase-blueprint.json maxLength / pattern constraints
const clip = (val: string | undefined, max: number, fallback = ""): string =>
  (val ?? fallback).toString().trim().slice(0, max);

const safeId = (raw: string): string =>
  raw.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120) || `id-${Date.now()}`;

const safeSlug = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 150) || `item-${Date.now()}`;

export interface AiChatRecord {
  id: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  recommendedIds?: string[];
  createdAt: string;
}

export async function isFirebaseAdmin(uid: string, email?: string | null, verified?: boolean): Promise<boolean> {
  if (verified && email === BOOTSTRAP_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, "admins", safeId(uid)));
    return snap.exists();
  } catch {
    return false;
  }
}

const inFlightProfileSync = new Map<string, Promise<UserProfile>>();

function mapDocToUserProfile(fbUser: FirebaseUser, existing: Record<string, unknown>, adminFlag: boolean): UserProfile {
  return {
    id: fbUser.uid,
    name: String(existing.name || fbUser.displayName || "Pelanggan CoffeeVerse"),
    username: String(existing.username || (fbUser.email || "user").split("@")[0]),
    email: String(existing.email || fbUser.email || ""),
    phone: String(existing.phone || ""),
    avatar: String(
      existing.avatar ||
        fbUser.photoURL ||
        "https://api.dicebear.com/9.x/initials/svg?seed=" + encodeURIComponent(fbUser.displayName || "CV")
    ),
    role: adminFlag || existing.role === "admin" ? "admin" : "customer",
    tier: (["Silver", "Gold", "Platinum", "Black Diamond"].includes(String(existing.tier))
      ? String(existing.tier)
      : "Silver") as UserProfile["tier"],
    rewardPoints: Number(existing.rewardPoints || 0),
    status: (existing.status as UserProfile["status"]) || "Active",
    bio: String(existing.bio || ""),
    referralCode: String(existing.referralCode || `CV-${fbUser.uid.slice(0, 6).toUpperCase()}`),
    twoFactorEnabled: Boolean(existing.twoFactorEnabled),
    addresses: [],
    createdAt: new Date().toISOString(),
    emailVerified: fbUser.emailVerified,
  };
}

export async function syncFirebaseUserProfile(fbUser: FirebaseUser): Promise<UserProfile> {
  const uid = safeId(fbUser.uid);
  const existingPromise = inFlightProfileSync.get(uid);
  if (existingPromise) {
    return existingPromise;
  }

  const syncTask = (async (): Promise<UserProfile> => {
    const path = `users/${uid}`;
    const userRef = doc(db, "users", uid);
    const adminFlag = await isFirebaseAdmin(fbUser.uid, fbUser.email, fbUser.emailVerified);
    const assignedRole = adminFlag ? "admin" : "customer";

    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (snap.exists()) {
      const existing = snap.data() as Record<string, unknown>;
      if (fbUser.emailVerified) {
        const nextName = clip(fbUser.displayName || String(existing.name || "Pelanggan"), 120, "Pelanggan");
        const nextAvatar = clip(fbUser.photoURL || String(existing.avatar || ""), 600);
        const needsUpdate = nextName !== existing.name || nextAvatar !== existing.avatar;
        if (needsUpdate) {
          try {
            await updateDoc(userRef, {
              name: nextName,
              avatar: nextAvatar,
              updatedAt: serverTimestamp(),
            });
          } catch (updateErr) {
            console.warn("Skipping non-critical profile refresh:", updateErr);
          }
        }
      }
      return mapDocToUserProfile(fbUser, existing, adminFlag);
    }

    if (fbUser.emailVerified) {
      try {
        await setDoc(userRef, {
          uid,
          name: clip(fbUser.displayName || "Pelanggan CoffeeVerse", 120, "Pelanggan CoffeeVerse"),
          email: clip(fbUser.email || "", 200),
          phone: clip(fbUser.phoneNumber || "", 40),
          avatar: clip(fbUser.photoURL || "", 600),
          role: assignedRole,
          tier: "Silver",
          rewardPoints: 0,
          status: "Active",
          bio: "",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (createErr) {
        // Recover cleanly if another concurrent tab/listener just created this user document
        try {
          const retrySnap = await getDoc(userRef);
          if (retrySnap.exists()) {
            return mapDocToUserProfile(fbUser, retrySnap.data() as Record<string, unknown>, adminFlag);
          }
        } catch {
          // Fall through to structured error handler below
        }
        handleFirestoreError(createErr, OperationType.CREATE, path);
      }
    }

    return mapDocToUserProfile(
      fbUser,
      {
        name: fbUser.displayName || "Pelanggan CoffeeVerse",
        email: fbUser.email || "",
        phone: fbUser.phoneNumber || "",
        avatar: fbUser.photoURL || "",
        role: assignedRole,
        tier: "Silver",
        rewardPoints: 0,
        status: "Active",
        bio: "",
      },
      adminFlag
    );
  })();

  inFlightProfileSync.set(uid, syncTask);
  try {
    return await syncTask;
  } finally {
    inFlightProfileSync.delete(uid);
  }
}

export async function fetchPublicCatalogSnapshot(): Promise<{
  products: Partial<Product>[];
  faqs: FaqItem[];
  stores: CmsStore[];
  stories: OurStoryEvent[];
  blogs: BlogPost[];
  coupons: Coupon[];
}> {
  const safeGet = async <T,>(path: string, qRef: ReturnType<typeof query>): Promise<T[]> => {
    try {
      const snap = await getDocs(qRef);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) })) as T[];
    } catch (error) {
      console.warn(`Firestore read skipped for ${path}:`, error);
      return [];
    }
  };

  const [products, faqs, stores, stories, blogs, coupons] = await Promise.all([
    safeGet<Partial<Product>>("products", query(collection(db, "products"), limit(50))),
    safeGet<FaqItem>(
      "faqs",
      query(collection(db, "faqs"), where("status", "==", "Published"), limit(50))
    ),
    safeGet<CmsStore>(
      "stores",
      query(collection(db, "stores"), where("status", "==", "Published"), limit(30))
    ),
    safeGet<OurStoryEvent>(
      "stories",
      query(collection(db, "stories"), where("status", "==", "Published"), limit(30))
    ),
    safeGet<BlogPost>(
      "blogPosts",
      query(collection(db, "blogPosts"), where("status", "==", "Published"), limit(40))
    ),
    safeGet<Coupon>("coupons", query(collection(db, "coupons"), limit(20))),
  ]);

  return { products, faqs, stores, stories, blogs, coupons };
}

export async function seedInitialCatalogToFirestore(payload: {
  products: Product[];
  faqs: FaqItem[];
  stores: CmsStore[];
  stories: OurStoryEvent[];
  blogs: BlogPost[];
  coupons: Coupon[];
}): Promise<number> {
  if (!auth.currentUser) {
    throw new Error("Silakan masuk sebagai Admin terlebih dahulu untuk mengisi data Firestore.");
  }
  const batch = writeBatch(db);
  let count = 0;

  payload.products.slice(0, 10).forEach((p) => {
    const ref = doc(db, "products", safeId(p.id));
    batch.set(ref, {
      name: clip(p.name, 160),
      slug: safeSlug(p.slug || p.name),
      brand: clip(p.brand || "CoffeeVerse", 100),
      categorySlug: clip(p.categorySlug || "espresso", 80),
      price: Math.max(0, Number(p.price) || 0),
      discountPrice: p.discountPrice ? Math.max(0, Number(p.discountPrice)) : 0,
      stock: Math.max(0, Number(p.stock) || 20),
      rating: Math.min(5, Math.max(0, Number(p.rating) || 4.8)),
      reviewCount: Math.max(0, Number(p.reviewCount) || 0),
      description: clip(p.description || "", 2000),
      thumbnail: clip(p.thumbnail || "", 600),
      origin: clip(p.origin || "Indonesia", 160),
      roastLevel: clip(p.roastingLevel || "Medium", 60),
      isBestSeller: Boolean(p.isBestSeller),
      isFlashSale: Boolean(p.isFlashSale),
      tasteNotes: (p.tasteNotes || []).slice(0, 10).map((t) => clip(t, 40)),
      updatedAt: serverTimestamp(),
    });
    count++;
  });

  payload.faqs.slice(0, 10).forEach((f) => {
    const ref = doc(db, "faqs", safeId(f.id));
    batch.set(ref, {
      category: clip(f.category, 80),
      question: clip(f.question, 300),
      answer: clip(f.answer, 3000),
      order: Math.max(0, Number(f.order) || 1),
      status: f.status || "Published",
      updatedAt: serverTimestamp(),
    });
    count++;
  });

  payload.stores.slice(0, 10).forEach((s) => {
    const ref = doc(db, "stores", safeId(s.id));
    batch.set(ref, {
      name: clip(s.name, 160),
      photo: clip(s.photo || "", 600),
      address: clip(s.address, 400),
      city: clip(s.city, 100),
      province: clip(s.province || "", 100),
      hours: clip(s.hours, 120),
      phone: clip(s.phone || "", 50),
      whatsapp: clip(s.whatsapp || "", 50),
      description: clip(s.description || "", 1000),
      isDriveThru: Boolean(s.isDriveThru),
      hasSeating: Boolean(s.hasSeating),
      status: s.status || "Published",
      updatedAt: serverTimestamp(),
    });
    count++;
  });

  payload.stories.slice(0, 10).forEach((st) => {
    const ref = doc(db, "stories", safeId(st.id));
    batch.set(ref, {
      year: Math.min(2100, Math.max(1900, Number(st.year) || 2024)),
      title: clip(st.title, 160),
      subtitle: clip(st.subtitle, 200),
      content: clip(st.content, 3000),
      photo: clip(st.photo || "", 600),
      videoUrl: clip(st.videoUrl || "", 600),
      status: st.status || "Published",
      updatedAt: serverTimestamp(),
    });
    count++;
  });

  payload.blogs.slice(0, 10).forEach((b) => {
    const ref = doc(db, "blogPosts", safeId(b.id));
    batch.set(ref, {
      title: clip(b.title, 200),
      slug: safeSlug(b.slug || b.title),
      category: clip(b.category, 80),
      author: clip(b.author || "CoffeeVerse Team", 120),
      summary: clip(b.summary || "", 600),
      content: clip(b.content || "", 15000),
      coverImage: clip(b.coverImage || "", 600),
      readTimeMinutes: Math.max(1, Number(b.readTimeMinutes) || 5),
      tags: (b.tags || []).slice(0, 10).map((t) => clip(t, 40)),
      isPinned: Boolean(b.isPinned),
      isFeaturedGuide: Boolean(b.isFeaturedGuide),
      status: b.status || "Published",
      publishedAt: clip(b.publishedAt || "", 80),
      updatedAt: serverTimestamp(),
    });
    count++;
  });

  payload.coupons.slice(0, 10).forEach((c) => {
    const ref = doc(db, "coupons", safeId(c.id));
    batch.set(ref, {
      code: clip(c.code, 40).toUpperCase(),
      discountType: c.type === "fixed" ? "fixed" : "percentage",
      value: Math.max(0, Number(c.value) || 0),
      minOrder: Math.max(0, Number(c.minPurchase) || 0),
      maxDiscount: Math.max(0, Number(c.maxDiscount) || 0),
      description: clip(c.description || "", 400),
      isActive: Boolean(c.isActive),
      updatedAt: serverTimestamp(),
    });
    count++;
  });

  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "seed_batch");
  }
}

export async function saveNewsletterToFirestore(email: string, source = "footer"): Promise<void> {
  const id = safeId(`sub-${Date.now()}`);
  try {
    await setDoc(doc(db, "newsletterSubscribers", id), {
      email: clip(email.toLowerCase(), 200),
      source: clip(source, 80),
      subscribedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `newsletterSubscribers/${id}`);
  }
}

export async function saveAiChatMessage(
  userId: string,
  role: "user" | "assistant",
  content: string,
  recommendedIds: string[] = []
): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const msgId = safeId(`msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
  const path = `users/${safeId(userId)}/ai_chats/${msgId}`;
  try {
    await setDoc(doc(db, "users", safeId(userId), "ai_chats", msgId), {
      userId: safeId(userId),
      role,
      content: clip(content, 10000),
      recommendedIds: recommendedIds.slice(0, 8),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAiChatHistory(
  userId: string,
  onMessages: (msgs: AiChatRecord[]) => void
): Unsubscribe {
  const path = `users/${safeId(userId)}/ai_chats`;
  const qRef = query(
    collection(db, "users", safeId(userId), "ai_chats"),
    orderBy("createdAt", "asc"),
    limit(40)
  );
  return onSnapshot(
    qRef,
    (snapshot) => {
      const items: AiChatRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          userId: String(data.userId || userId),
          role: data.role === "assistant" ? "assistant" : "user",
          content: String(data.content || ""),
          recommendedIds: Array.isArray(data.recommendedIds) ? (data.recommendedIds as string[]) : [],
          createdAt: new Date().toISOString(),
        };
      });
      onMessages(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function clearAiChatHistory(userId: string, messageIds: string[]): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  for (const id of messageIds) {
    try {
      await deleteDoc(doc(db, "users", safeId(userId), "ai_chats", safeId(id)));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${safeId(userId)}/ai_chats/${safeId(id)}`);
    }
  }
}
