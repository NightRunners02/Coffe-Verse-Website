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
  type Timestamp,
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
  Address,
  BlogPost,
  CmsStore,
  Coupon,
  FaqItem,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  OurStoryEvent,
  Product,
  RewardPointLog,
  SitePresence,
  UserProfile,
} from "../types";

// Sanitize helpers aligned with firebase-blueprint.json & firestore.rules constraints
const clip = (val: string | undefined, max: number, fallback = ""): string =>
  (val ?? fallback).toString().trim().slice(0, max);

export const safeId = (raw: string): string =>
  raw.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120) || `id-${Date.now()}`;

const safeSlug = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 150) || `item-${Date.now()}`;

export function computeMemberTier(points: number): UserProfile["tier"] {
  if (points >= 3500) return "Black Diamond";
  if (points >= 1500) return "Platinum";
  if (points >= 500) return "Gold";
  return "Silver";
}

function parseJsonArray<T>(raw: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function parseTimestampToIso(val: unknown): string {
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

export function mapDocToUserProfile(
  uid: string,
  existing: Record<string, unknown>,
  adminFlag: boolean,
  fbUser?: FirebaseUser | null
): UserProfile {
  const rewardPoints = Math.max(0, Number(existing.rewardPoints || 0));
  const rawTier = String(existing.tier || "");
  const tier = (["Silver", "Gold", "Platinum", "Black Diamond"].includes(rawTier)
    ? rawTier
    : computeMemberTier(rewardPoints)) as UserProfile["tier"];

  const name = String(existing.name || fbUser?.displayName || "Pelanggan CoffeeVerse");
  const email = String(existing.email || fbUser?.email || "");
  const avatar = String(
    existing.avatar ||
      fbUser?.photoURL ||
      "https://api.dicebear.com/9.x/initials/svg?seed=" + encodeURIComponent(name || "CV")
  );

  const addresses = parseJsonArray<Address>(existing.addressesJson, []);
  const pointsHistory = parseJsonArray<RewardPointLog>(existing.pointsHistoryJson, []);
  const lastActiveIso =
    typeof existing.lastActiveAt === "string" && existing.lastActiveAt
      ? existing.lastActiveAt
      : parseTimestampToIso(existing.updatedAt || existing.createdAt);

  return {
    id: uid,
    name,
    username: String(existing.username || (email || "user").split("@")[0]),
    email,
    phone: String(existing.phone || fbUser?.phoneNumber || ""),
    avatar,
    role: adminFlag || existing.role === "admin" ? "admin" : "customer",
    tier,
    rewardPoints,
    pointsHistory,
    status: (existing.status as UserProfile["status"]) || "Active",
    bio: String(existing.bio || ""),
    gender: (existing.gender as UserProfile["gender"]) || undefined,
    birthday: String(existing.birthday || ""),
    referralCode: String(existing.referralCode || `CV-${uid.slice(0, 6).toUpperCase()}`),
    twoFactorEnabled: Boolean(existing.twoFactorEnabled),
    addresses,
    createdAt: parseTimestampToIso(existing.createdAt),
    lastLogin: lastActiveIso,
    lastActiveAt: lastActiveIso,
    lastActivityPage: existing.lastActivityPage ? String(existing.lastActivityPage) : undefined,
    lastActivityDesc: existing.lastActivityDesc ? String(existing.lastActivityDesc) : undefined,
    isOnline: typeof existing.isOnline === "boolean" ? existing.isOnline : undefined,
    emailVerified: fbUser ? fbUser.emailVerified : true,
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
      // Never overwrite user-edited name, avatar, email, or phone if already set in Firestore
      if (fbUser.emailVerified) {
        const patch: Record<string, unknown> = {};
        if (!existing.name && fbUser.displayName) {
          patch.name = clip(fbUser.displayName, 120, "Pelanggan");
        }
        if (!existing.avatar && fbUser.photoURL) {
          patch.avatar = clip(fbUser.photoURL, 600);
        }
        if (Object.keys(patch).length > 0) {
          patch.updatedAt = serverTimestamp();
          try {
            await updateDoc(userRef, patch);
          } catch (updateErr) {
            console.warn("Skipping non-critical profile backfill:", updateErr);
          }
        }
      }
      return mapDocToUserProfile(uid, existing, adminFlag, fbUser);
    }

    const defaultUsername = clip((fbUser.email || "user").split("@")[0], 80, "user");
    const defaultRef = `CV-${uid.slice(0, 6).toUpperCase()}`;

    if (fbUser.emailVerified) {
      try {
        await setDoc(userRef, {
          uid,
          name: clip(fbUser.displayName || "Pelanggan CoffeeVerse", 120, "Pelanggan CoffeeVerse"),
          username: defaultUsername,
          email: clip(fbUser.email || "", 200),
          phone: clip(fbUser.phoneNumber || "", 40),
          avatar: clip(fbUser.photoURL || "", 600),
          role: assignedRole,
          tier: "Silver",
          rewardPoints: 0,
          status: "Active",
          bio: "",
          gender: "",
          birthday: "",
          referralCode: defaultRef,
          addressesJson: "[]",
          pointsHistoryJson: "[]",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (createErr) {
        try {
          const retrySnap = await getDoc(userRef);
          if (retrySnap.exists()) {
            return mapDocToUserProfile(uid, retrySnap.data() as Record<string, unknown>, adminFlag, fbUser);
          }
        } catch {
          // Fall through to structured error handler below
        }
        handleFirestoreError(createErr, OperationType.CREATE, path);
      }
    }

    return mapDocToUserProfile(
      uid,
      {
        name: fbUser.displayName || "Pelanggan CoffeeVerse",
        username: defaultUsername,
        email: fbUser.email || "",
        phone: fbUser.phoneNumber || "",
        avatar: fbUser.photoURL || "",
        role: assignedRole,
        tier: "Silver",
        rewardPoints: 0,
        status: "Active",
        bio: "",
        referralCode: defaultRef,
        addressesJson: "[]",
        pointsHistoryJson: "[]",
      },
      adminFlag,
      fbUser
    );
  })();

  inFlightProfileSync.set(uid, syncTask);
  try {
    return await syncTask;
  } finally {
    inFlightProfileSync.delete(uid);
  }
}

export async function saveUserProfileToFirestore(uid: string, profile: UserProfile): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const targetUid = safeId(uid);
  if (auth.currentUser.uid !== targetUid) return;
  const userRef = doc(db, "users", targetUid);
  const addressesJson = JSON.stringify((profile.addresses || []).slice(0, 20)).slice(0, 11800);
  const pointsHistoryJson = JSON.stringify((profile.pointsHistory || []).slice(0, 50)).slice(0, 14800);
  const pts = Math.max(0, Math.round(Number(profile.rewardPoints || 0)));

  try {
    await updateDoc(userRef, {
      name: clip(profile.name, 120, "Pelanggan CoffeeVerse"),
      username: clip(profile.username, 80),
      email: clip(profile.email, 200),
      phone: clip(profile.phone, 40),
      avatar: clip(profile.avatar, 600),
      bio: clip(profile.bio, 500),
      gender: clip(profile.gender, 20),
      birthday: clip(profile.birthday, 30),
      addressesJson,
      rewardPoints: pts,
      tier: computeMemberTier(pts),
      pointsHistoryJson,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Firestore user profile save warning:", error);
  }
}

export async function updateUserPresenceInFirestore(
  uid: string,
  payload: {
    isOnline: boolean;
    lastActiveAt: string;
    lastActivityPage?: string;
    lastActivityDesc?: string;
  }
): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const targetUid = safeId(uid);
  if (auth.currentUser.uid !== targetUid) return;
  const userRef = doc(db, "users", targetUid);
  try {
    await updateDoc(userRef, {
      isOnline: Boolean(payload.isOnline),
      lastActiveAt: clip(payload.lastActiveAt, 80, new Date().toISOString()),
      ...(payload.lastActivityPage ? { lastActivityPage: clip(payload.lastActivityPage, 100) } : {}),
      ...(payload.lastActivityDesc ? { lastActivityDesc: clip(payload.lastActivityDesc, 240) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Firestore user presence update skipped:", error);
  }
}

const createdPresenceSessions = new Set<string>();

export async function upsertSitePresenceInFirestore(payload: {
  sessionId: string;
  userId?: string;
  displayName: string;
  userType: "guest" | "customer" | "admin";
  currentPage: string;
  lastAction: string;
  deviceLabel?: string;
  isOnline: boolean;
}): Promise<void> {
  const sid = safeId(payload.sessionId);
  const ref = doc(db, "sitePresence", sid);

  const authUid = auth.currentUser?.uid ? safeId(auth.currentUser.uid) : undefined;
  const resolvedUserId =
    payload.userId && authUid && safeId(payload.userId) === authUid ? authUid : undefined;

  const baseFields: Record<string, unknown> = {
    displayName: clip(payload.displayName, 120, "Pengunjung CoffeeVerse"),
    userType: payload.userType,
    currentPage: clip(payload.currentPage, 100, "Beranda Utama"),
    lastAction: clip(payload.lastAction, 240, "Membuka website CoffeeVerse"),
    deviceLabel: clip(payload.deviceLabel || "Web Browser", 80),
    isOnline: Boolean(payload.isOnline),
    updatedAt: serverTimestamp(),
  };
  if (resolvedUserId) {
    baseFields.userId = resolvedUserId;
  }

  try {
    if (createdPresenceSessions.has(sid)) {
      await updateDoc(ref, baseFields);
      return;
    }
    const existingSnap = await getDoc(ref).catch(() => null);
    if (existingSnap && existingSnap.exists()) {
      createdPresenceSessions.add(sid);
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        sessionId: sid,
        ...baseFields,
        openedAt: serverTimestamp(),
      });
      createdPresenceSessions.add(sid);
    }
  } catch (error) {
    // Fallback: if update failed due to missing doc, attempt create once
    try {
      await setDoc(ref, {
        sessionId: sid,
        ...baseFields,
        openedAt: serverTimestamp(),
      });
      createdPresenceSessions.add(sid);
    } catch {
      console.warn("Site presence sync skipped:", error);
    }
  }
}

export function subscribeSitePresence(onPresences: (items: SitePresence[]) => void): Unsubscribe {
  const qRef = query(
    collection(db, "sitePresence"),
    orderBy("updatedAt", "desc"),
    limit(30)
  );
  return onSnapshot(
    qRef,
    (snap) => {
      const list: SitePresence[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          sessionId: String(data.sessionId || d.id),
          userId: data.userId ? String(data.userId) : undefined,
          displayName: String(data.displayName || "Pengunjung CoffeeVerse"),
          userType: (data.userType === "admin" || data.userType === "customer" ? data.userType : "guest") as SitePresence["userType"],
          currentPage: String(data.currentPage || "Beranda Utama"),
          lastAction: String(data.lastAction || "Membuka website CoffeeVerse"),
          deviceLabel: data.deviceLabel ? String(data.deviceLabel) : undefined,
          isOnline: Boolean(data.isOnline),
          openedAt: parseTimestampToIso(data.openedAt),
          updatedAt: parseTimestampToIso(data.updatedAt),
        };
      });
      onPresences(list);
    },
    (error) => {
      console.warn("Site presence snapshot warning:", error);
    }
  );
}

export async function adminUpdateUserInFirestore(userId: string, profile: UserProfile): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const targetUid = safeId(userId);
  const userRef = doc(db, "users", targetUid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) return; // Local-only demo user not stored in Firestore
    const addressesJson = JSON.stringify((profile.addresses || []).slice(0, 20)).slice(0, 11800);
    const pointsHistoryJson = JSON.stringify((profile.pointsHistory || []).slice(0, 50)).slice(0, 14800);
    const pts = Math.max(0, Math.round(Number(profile.rewardPoints || 0)));
    await updateDoc(userRef, {
      name: clip(profile.name, 120, "Pelanggan CoffeeVerse"),
      username: clip(profile.username, 80),
      email: clip(profile.email, 200),
      phone: clip(profile.phone, 40),
      avatar: clip(profile.avatar, 600),
      role: profile.role === "admin" ? "admin" : "customer",
      status: profile.status || "Active",
      bio: clip(profile.bio, 500),
      gender: clip(profile.gender, 20),
      birthday: clip(profile.birthday, 30),
      addressesJson,
      rewardPoints: pts,
      tier: computeMemberTier(pts),
      pointsHistoryJson,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Admin Firestore user update warning:", error);
  }
}

export function subscribeUserProfile(
  fbUser: FirebaseUser,
  adminFlag: boolean,
  onProfile: (profile: UserProfile) => void
): Unsubscribe {
  const uid = safeId(fbUser.uid);
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, "users", uid),
    (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.data() as Record<string, unknown>;
      onProfile(mapDocToUserProfile(uid, data, adminFlag, fbUser));
    },
    (error) => {
      console.warn("User profile snapshot warning:", error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribePublicCatalog(
  isAdminMode: boolean,
  callbacks: {
    onProducts?: (items: Partial<Product>[]) => void;
    onFaqs?: (items: FaqItem[]) => void;
    onStores?: (items: CmsStore[]) => void;
    onStories?: (items: OurStoryEvent[]) => void;
    onBlogs?: (items: BlogPost[]) => void;
    onCoupons?: (items: Coupon[]) => void;
  }
): () => void {
  const unsubs: Unsubscribe[] = [];

  const attach = <T,>(
    path: string,
    qRef: ReturnType<typeof query>,
    cb?: (items: T[]) => void
  ) => {
    if (!cb) return;
    const unsub = onSnapshot(
      qRef,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Record<string, unknown>),
        })) as T[];
        cb(list);
      },
      (err) => {
        console.warn(`Realtime snapshot skipped for ${path}:`, err);
      }
    );
    unsubs.push(unsub);
  };

  attach<Partial<Product>>(
    "products",
    query(collection(db, "products"), limit(50)),
    callbacks.onProducts
  );
  attach<FaqItem>(
    "faqs",
    isAdminMode
      ? query(collection(db, "faqs"), limit(50))
      : query(collection(db, "faqs"), where("status", "==", "Published"), limit(50)),
    callbacks.onFaqs
  );
  attach<CmsStore>(
    "stores",
    isAdminMode
      ? query(collection(db, "stores"), limit(40))
      : query(collection(db, "stores"), where("status", "==", "Published"), limit(40)),
    callbacks.onStores
  );
  attach<OurStoryEvent>(
    "stories",
    isAdminMode
      ? query(collection(db, "stories"), limit(40))
      : query(collection(db, "stories"), where("status", "==", "Published"), limit(40)),
    callbacks.onStories
  );
  attach<BlogPost>(
    "blogPosts",
    isAdminMode
      ? query(collection(db, "blogPosts"), limit(50))
      : query(collection(db, "blogPosts"), where("status", "==", "Published"), limit(50)),
    callbacks.onBlogs
  );
  attach<Coupon>(
    "coupons",
    query(collection(db, "coupons"), limit(30)),
    callbacks.onCoupons
  );

  return () => {
    unsubs.forEach((fn) => fn());
  };
}

function mapDocToOrder(docId: string, data: Record<string, unknown>): Order {
  if (typeof data.orderSnapshotJson === "string" && data.orderSnapshotJson.trim()) {
    try {
      const parsed = JSON.parse(data.orderSnapshotJson) as Order;
      return {
        ...parsed,
        id: docId,
        orderStatus: (data.status as OrderStatus) || parsed.orderStatus || "Processing",
        paymentStatus: (data.paymentStatus as Order["paymentStatus"]) || parsed.paymentStatus || "Paid",
      };
    } catch {
      // Fallback below
    }
  }

  return {
    id: docId,
    orderNumber: String(data.orderNumber || docId),
    createdAt: parseTimestampToIso(data.createdAt),
    userId: String(data.userId || "guest"),
    customerName: String(data.customerName || "Pelanggan CoffeeVerse"),
    customerEmail: String(data.customerEmail || ""),
    customerPhone: String(data.customerPhone || ""),
    shippingAddress: {
      id: "addr-fs",
      label: "Alamat Pengiriman",
      recipientName: String(data.customerName || "Pelanggan CoffeeVerse"),
      phone: String(data.customerPhone || "-"),
      fullAddress: String(data.deliveryAddress || "-"),
      city: "-",
      province: "-",
      postalCode: "-",
      isPrimary: true,
    },
    items: [],
    subtotal: Number(data.subtotal || data.totalAmount || 0),
    shippingFee: Number(data.shippingFee || 0),
    taxAmount: Number(data.taxAmount || 0),
    discountAmount: Number(data.discount || 0),
    pointsUsed: Number(data.pointsUsed || 0),
    pointsDiscountAmount: Number(data.pointsDiscountAmount || 0),
    grandTotal: Number(data.totalAmount || 0),
    paymentMethod: (data.paymentMethod as Order["paymentMethod"]) || "QRIS",
    paymentStatus: (data.paymentStatus as Order["paymentStatus"]) || "Paid",
    orderStatus: (data.status as OrderStatus) || "Processing",
    courier: String(data.courier || "CoffeeVerse Express"),
    trackingNumber: String(data.trackingNumber || `CVX-${docId.slice(-6).toUpperCase()}`),
    notes: data.notes ? String(data.notes) : undefined,
    pointsEarned: Number(data.pointsEarned || 0),
    timeline: [
      { status: "Pending", time: "Tercatat", description: "Pesanan berhasil dibuat", completed: true },
      { status: "Processing", time: "Tercatat", description: "Pesanan diproses", completed: true },
    ],
  };
}

export function subscribeOrders(
  uid: string,
  isAdminUser: boolean,
  onOrders: (orders: Order[]) => void
): Unsubscribe {
  const path = "orders";
  const qRef = isAdminUser
    ? query(collection(db, "orders"), limit(50))
    : query(collection(db, "orders"), where("userId", "==", safeId(uid)), limit(50));

  return onSnapshot(
    qRef,
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onOrders(list);
    },
    (error) => {
      console.warn("Orders realtime snapshot warning:", error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminUsers(onUsers: (users: UserProfile[]) => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, "users"), limit(50)),
    (snap) => {
      const list = snap.docs.map((d) =>
        mapDocToUserProfile(d.id, d.data() as Record<string, unknown>, d.data()?.role === "admin")
      );
      onUsers(list);
    },
    (error) => {
      console.warn("Admin users snapshot warning:", error);
    }
  );
}

export function subscribeAdminNewsletter(onSubs: (subs: NewsletterSubscriber[]) => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, "newsletterSubscribers"), limit(50)),
    (snap) => {
      const list: NewsletterSubscriber[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          email: String(data.email || ""),
          source: String(data.source || "Website Footer"),
          subscribedAt: new Date(parseTimestampToIso(data.subscribedAt)).toLocaleString("id-ID", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
        };
      });
      onSubs(list);
    },
    (error) => {
      console.warn("Newsletter snapshot warning:", error);
    }
  );
}

export async function saveOrderToFirestore(order: Order): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const orderId = safeId(order.id);
  const path = `orders/${orderId}`;
  // Slim snapshot items so JSON stays well under 24KB limit
  const slimOrder: Order = {
    ...order,
    items: order.items.map((ci) => ({
      ...ci,
      product: {
        ...ci.product,
        description: clip(ci.product.description, 160),
        gallery: [],
      },
    })),
  };
  const orderSnapshotJson = JSON.stringify(slimOrder).slice(0, 24500);
  const addrText = `${order.shippingAddress.fullAddress}, ${order.shippingAddress.city} ${order.shippingAddress.postalCode}`;

  try {
    await setDoc(doc(db, "orders", orderId), {
      userId: safeId(auth.currentUser.uid),
      orderNumber: clip(order.orderNumber, 64),
      status: order.orderStatus === "Pending" ? "Pending" : "Processing",
      paymentStatus: clip(order.paymentStatus, 30, "Paid"),
      totalAmount: Math.max(0, Number(order.grandTotal) || 0),
      subtotal: Math.max(0, Number(order.subtotal) || 0),
      discount: Math.max(0, Number(order.discountAmount) || 0),
      shippingFee: Math.max(0, Number(order.shippingFee) || 0),
      taxAmount: Math.max(0, Number(order.taxAmount) || 0),
      pointsEarned: Math.max(0, Number(order.pointsEarned) || 0),
      pointsUsed: Math.max(0, Number(order.pointsUsed) || 0),
      pointsDiscountAmount: Math.max(0, Number(order.pointsDiscountAmount) || 0),
      paymentMethod: clip(order.paymentMethod, 80),
      courier: clip(order.courier, 120),
      trackingNumber: clip(order.trackingNumber, 80),
      customerName: clip(order.customerName, 120),
      customerEmail: clip(order.customerEmail, 200),
      customerPhone: clip(order.customerPhone, 40),
      deliveryAddress: clip(addrText, 500),
      notes: clip(order.notes, 500),
      itemCount: Math.max(0, order.items.reduce((s, i) => s + i.quantity, 0)),
      orderSnapshotJson,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn(`Order Firestore write skipped for ${path}:`, error);
  }
}

export async function updateOrderStatusInFirestore(order: Order): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const orderId = safeId(order.id);
  const orderRef = doc(db, "orders", orderId);
  try {
    const snap = await getDoc(orderRef);
    if (!snap.exists()) return;
    const orderSnapshotJson = JSON.stringify(order).slice(0, 24500);
    await updateDoc(orderRef, {
      status: order.orderStatus,
      paymentStatus: clip(order.paymentStatus, 30, "Paid"),
      orderSnapshotJson,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Firestore order status update warning:", error);
  }
}

export async function saveProductToFirestore(p: Product): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  try {
    await setDoc(doc(db, "products", safeId(p.id)), {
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
  } catch (error) {
    console.warn("Product Firestore save warning:", error);
  }
}

export async function saveFaqToFirestore(f: FaqItem): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  try {
    await setDoc(doc(db, "faqs", safeId(f.id)), {
      category: clip(f.category, 80, "Umum"),
      question: clip(f.question, 300, "Pertanyaan"),
      answer: clip(f.answer, 3000, "Jawaban"),
      order: Math.max(0, Number(f.order) || 1),
      status: f.status || "Published",
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("FAQ Firestore save warning:", error);
  }
}

export async function saveStoreToFirestore(s: CmsStore): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  try {
    await setDoc(doc(db, "stores", safeId(s.id)), {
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
  } catch (error) {
    console.warn("Store Firestore save warning:", error);
  }
}

export async function saveStoryToFirestore(st: OurStoryEvent): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  try {
    await setDoc(doc(db, "stories", safeId(st.id)), {
      year: Math.min(2100, Math.max(1900, Number(st.year) || 2024)),
      title: clip(st.title, 160),
      subtitle: clip(st.subtitle, 200),
      content: clip(st.content, 3000),
      photo: clip(st.photo || "", 600),
      videoUrl: clip(st.videoUrl || "", 600),
      status: st.status || "Published",
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Story Firestore save warning:", error);
  }
}

export async function saveBlogToFirestore(b: BlogPost): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  try {
    await setDoc(doc(db, "blogPosts", safeId(b.id)), {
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
      status: b.status === "Draft" ? "Draft" : "Published",
      publishedAt: clip(b.publishedAt || "", 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Blog Firestore save warning:", error);
  }
}

export async function saveCouponToFirestore(c: Coupon): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  try {
    await setDoc(doc(db, "coupons", safeId(c.id)), {
      code: clip(c.code, 40).toUpperCase(),
      discountType: c.type === "fixed" ? "fixed" : "percentage",
      value: Math.max(0, Number(c.value) || 0),
      minOrder: Math.max(0, Number(c.minPurchase) || 0),
      maxDiscount: Math.max(0, Number(c.maxDiscount) || 0),
      description: clip(c.description || "", 400),
      isActive: Boolean(c.isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn("Coupon Firestore save warning:", error);
  }
}

export async function deleteFirestoreDoc(collectionName: string, id: string): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const path = `${collectionName}/${safeId(id)}`;
  try {
    await deleteDoc(doc(db, collectionName, safeId(id)));
  } catch (error) {
    console.warn(`Delete ${path} warning:`, error);
  }
}

export interface DeleteUserResult {
  success: boolean;
  deletedFromDb: boolean;
  deletedDocs: number;
  error?: string;
}

export async function deleteUserCascadeFromFirestore(
  userId: string,
  meta?: { name?: string; email?: string }
): Promise<DeleteUserResult> {
  const current = auth.currentUser;
  if (!current || !current.emailVerified) {
    return {
      success: true,
      deletedFromDb: false,
      deletedDocs: 0,
    };
  }

  const targetUid = safeId(userId);
  if (targetUid === current.uid) {
    return {
      success: false,
      deletedFromDb: false,
      deletedDocs: 0,
      error: "Tidak dapat menghapus akun admin yang sedang digunakan.",
    };
  }
  if (meta?.email && meta.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return {
      success: false,
      deletedFromDb: false,
      deletedDocs: 0,
      error: "Akun bootstrap admin utama dilindungi dan tidak dapat dihapus.",
    };
  }

  let deletedDocs = 0;

  try {
    const userRef = doc(db, "users", targetUid);
    const userSnap = await getDoc(userRef);

    // 1. Delete user's ai_chats subcollection docs (bounded)
    try {
      const chatsSnap = await getDocs(
        query(collection(db, "users", targetUid, "ai_chats"), limit(100))
      );
      if (!chatsSnap.empty) {
        const chatBatch = writeBatch(db);
        chatsSnap.docs.forEach((d) => chatBatch.delete(d.ref));
        await chatBatch.commit();
        deletedDocs += chatsSnap.size;
      }
    } catch (subErr) {
      console.warn("Cleanup ai_chats warning:", subErr);
    }

    // 2. Delete user's real-time sitePresence entries (bounded)
    try {
      const presSnap = await getDocs(
        query(collection(db, "sitePresence"), where("userId", "==", targetUid), limit(50))
      );
      if (!presSnap.empty) {
        const presBatch = writeBatch(db);
        presSnap.docs.forEach((d) => presBatch.delete(d.ref));
        await presBatch.commit();
        deletedDocs += presSnap.size;
      }
    } catch (presErr) {
      console.warn("Cleanup sitePresence warning:", presErr);
    }

    // 3. Remove admin ACL marker doc if present
    try {
      const adminRef = doc(db, "admins", targetUid);
      const adminSnap = await getDoc(adminRef);
      if (adminSnap.exists()) {
        await deleteDoc(adminRef);
        deletedDocs += 1;
      }
    } catch (admErr) {
      console.warn("Cleanup admins ACL warning:", admErr);
    }

    // 4. Delete primary user profile doc if stored in Firestore
    const existedInDb = userSnap.exists();
    if (existedInDb) {
      await deleteDoc(userRef);
      deletedDocs += 1;
    }

    // 5. Record immutable audit trail in cmsAuditLogs
    try {
      const logId = safeId(`del-usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
      await setDoc(doc(db, "cmsAuditLogs", logId), {
        adminUid: current.uid,
        adminEmail: clip(current.email || BOOTSTRAP_ADMIN_EMAIL, 200),
        action: "DELETE_USER",
        details: clip(
          `Menghapus permanen user "${meta?.name || targetUid}" (${meta?.email || targetUid}) [${targetUid}] · ${deletedDocs} dokumen dibersihkan`,
          1000
        ),
        createdAt: serverTimestamp(),
      });
    } catch (auditErr) {
      console.warn("Audit log DELETE_USER warning:", auditErr);
    }

    return {
      success: true,
      deletedFromDb: existedInDb || deletedDocs > 0,
      deletedDocs,
    };
  } catch (error) {
    const rawMsg = error instanceof Error ? error.message : String(error);
    try {
      handleFirestoreError(error, OperationType.DELETE, `users/${targetUid}`);
    } catch (wrapped) {
      console.error("Structured deleteUser error:", wrapped);
    }
    return {
      success: false,
      deletedFromDb: false,
      deletedDocs,
      error: rawMsg.includes("Missing or insufficient permissions")
        ? "Izin Firestore ditolak. Pastikan Anda masuk sebagai admin terverifikasi."
        : `Gagal menghapus user dari database: ${rawMsg}`,
    };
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
