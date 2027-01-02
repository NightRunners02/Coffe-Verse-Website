import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from "firebase/auth";
import { auth, googleProvider, BOOTSTRAP_ADMIN_EMAIL } from "../lib/firebase";
import {
  syncFirebaseUserProfile,
  seedInitialCatalogToFirestore,
  saveNewsletterToFirestore,
  computeMemberTier,
  saveUserProfileToFirestore,
  adminUpdateUserInFirestore,
  subscribeUserProfile,
  subscribePublicCatalog,
  subscribeOrders,
  subscribeAdminUsers,
  subscribeAdminNewsletter,
  saveOrderToFirestore,
  updateOrderStatusInFirestore,
  saveProductToFirestore,
  saveFaqToFirestore,
  saveStoreToFirestore,
  saveStoryToFirestore,
  saveBlogToFirestore,
  saveCouponToFirestore,
  deleteFirestoreDoc,
  deleteUserCascadeFromFirestore,
  updateUserPresenceInFirestore,
  upsertSitePresenceInFirestore,
  subscribeSitePresence,
} from "../services/firestoreService";
import {
  subscribePublicReviews,
  createReviewInFirestore,
  replyToReviewInFirestore,
  incrementReviewHelpfulInFirestore,
  deleteReviewInFirestore,
} from "../features/ratings/ratingService";
import { resolveViewFromPath } from "../routes/routeConfig";
import {
  UserProfile,
  UserStatus,
  UserActivityLog,
  Product,
  CartItem,
  Order,
  Review,
  Coupon,
  AppNotification,
  Role,
  Language,
  Currency,
  OrderStatus,
  ProductCustomization,
  Category,
  Address,
  NewsletterSubscriber,
  FaqItem,
  CmsStore,
  OurStoryEvent,
  CmsAuditLog,
  BlogPost,
  RewardPointLog,
  SitePresence,
} from "../types";
import {
  MOCK_USER,
  MOCK_ADMIN,
  INITIAL_ALL_USERS,
  MOCK_PRODUCTS,
  MOCK_CATEGORIES,
  MOCK_ORDERS,
  MOCK_REVIEWS,
  MOCK_COUPONS,
  MOCK_NOTIFICATIONS,
  MOCK_BLOGS,
} from "../data/mockData";

export type ViewTab =
  | "home"
  | "menu"
  | "product-detail"
  | "cart"
  | "checkout"
  | "order-tracking"
  | "user-dashboard"
  | "admin-dashboard"
  | "user-login"
  | "admin-login"
  | "blog"
  | "locations"
  | "ratings"
  | "ai-barista"
  | "wishlist"
  | "auth-modal";

interface AppContextType {
  // Navigation & Theme
  currentView: ViewTab;
  setCurrentView: (view: ViewTab, fromRouter?: boolean) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  role: Role;
  setRole: (role: Role) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (curr: Currency) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // Search & Filter state
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategorySlug: string;
  setSelectedCategorySlug: (cat: string) => void;

  // User Auth & Profile
  user: UserProfile | null;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  allUsers: UserProfile[];
  activityLogs: UserActivityLog[];
  livePresences: SitePresence[];
  isAuthenticated: boolean;
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  isSyncingFirestore: boolean;
  login: (email: string, password: string, targetRole?: Role) => { success: boolean; message: string };
  loginWithGoogle: (targetRole?: Role) => Promise<{ success: boolean; message: string }>;
  seedFirestoreData: () => Promise<{ success: boolean; count: number; message: string }>;
  logout: () => void;
  register: (name: string, email: string, phone: string, password?: string) => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  addAddress: (addr: Omit<Address, "id">) => void;
  deleteAddress: (id: string) => void;

  // Admin User Management
  updateUserByAdmin: (userId: string, updated: Partial<UserProfile>) => void;
  setUserStatusByAdmin: (userId: string, status: UserStatus) => void;
  deleteUserByAdmin: (userId: string) => Promise<{ success: boolean; message: string }>;
  resetUserPasswordByAdmin: (userId: string) => string;
  setUserPointsByAdmin: (userId: string, points: number) => void;
  getUserProfileCompletion: (u: UserProfile) => number;
  logUserActivity: (userId: string, action: string, description: string) => void;

  // Products & Categories
  products: Product[];
  categories: Category[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updated: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Cart Management
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, customization?: ProductCustomization) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;

  // Wishlist
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Orders
  orders: Order[];
  allOrders: Order[];
  placeOrder: (
    shippingAddress: Address,
    paymentMethod: Order["paymentMethod"],
    courier: string,
    notes?: string,
    pointsToRedeem?: number
  ) => Order;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  redeemRewardPointsForCoupon: (
    pointsCost: number,
    title: string,
    couponTemplate: { type: Coupon["type"]; value: number; minPurchase?: number; maxDiscount?: number }
  ) => { success: boolean; coupon?: Coupon; message: string };

  // Reviews
  reviews: Review[];
  addReview: (
    productId: string,
    rating: number,
    comment: string,
    photos?: string[],
    options?: { reviewerName?: string; productName?: string }
  ) => void;
  adminReplyReview: (reviewId: string, replyText: string) => void;
  voteHelpful: (reviewId: string) => void;
  deleteReview: (reviewId: string) => void;

  // Coupons
  coupons: Coupon[];
  addCoupon: (coupon: Coupon) => void;
  updateCoupon: (id: string, updated: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  toggleCouponStatus: (id: string) => void;

  // Notifications
  notifications: AppNotification[];
  unreadNotificationCount: number;
  notification: { id?: string; title?: string; message: string; type?: string } | null;
  clearNotification: () => void;
  addNotification: (notif: { id?: string; title?: string; message: string; type?: string; linkUrl?: string }) => void;
  setNotification: (notif: { id?: string; title?: string; message: string; type?: string; linkUrl?: string }) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Newsletter Subscribers (Admin feature)
  newsletterSubscribers: NewsletterSubscriber[];
  subscribeNewsletter: (email: string) => boolean;
  removeNewsletterSubscriber: (id: string) => void;

  // CMS States & Methods
  cmsFaqs: FaqItem[];
  addFaqItem: (faq: Omit<FaqItem, "id" | "createdAt" | "updatedAt">) => void;
  updateFaqItem: (id: string, updated: Partial<FaqItem>) => void;
  deleteFaqItem: (id: string) => void;
  reorderFaqs: (reordered: FaqItem[]) => void;

  cmsStores: CmsStore[];
  addStoreLocation: (store: Omit<CmsStore, "id">) => void;
  updateStoreLocation: (id: string, updated: Partial<CmsStore>) => void;
  deleteStoreLocation: (id: string) => void;

  cmsStories: OurStoryEvent[];
  addStoryEvent: (story: Omit<OurStoryEvent, "id">) => void;
  updateStoryEvent: (id: string, updated: Partial<OurStoryEvent>) => void;
  deleteStoryEvent: (id: string) => void;

  cmsAuditLogs: CmsAuditLog[];
  addCmsAuditLog: (action: string, details: string) => void;

  // CMS Blog & Brewing Guide
  cmsBlogs: BlogPost[];
  addBlogPost: (post: Omit<BlogPost, "id" | "likes" | "views" | "publishedAt">) => void;
  updateBlogPost: (id: string, updated: Partial<BlogPost>) => void;
  deleteBlogPost: (id: string) => void;
  selectedBlogPostId: string | null;
  setSelectedBlogPostId: (id: string | null) => void;

  // Utilities & Helpers
  formatPrice: (amountInIDR: number) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// LocalStorage helpers for persistent real-time data storage
const loadStorage = <T,>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    if (item !== null) {
      return JSON.parse(item);
    }
  } catch (err) {
    console.error(`Gagal membaca data '${key}' dari localStorage:`, err);
  }
  return fallback;
};

const saveStorage = <T,>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Gagal menyimpan data '${key}' ke localStorage:`, err);
  }
};

const VIEW_LABELS: Record<ViewTab, string> = {
  home: "Beranda Utama",
  menu: "Katalog Menu",
  "product-detail": "Detail Produk",
  cart: "Keranjang Belanja",
  checkout: "Checkout Pesanan",
  "order-tracking": "Lacak Pesanan",
  "user-dashboard": "Dashboard Pelanggan",
  "admin-dashboard": "Admin Control Room",
  "user-login": "Login Pelanggan",
  "admin-login": "Login Admin",
  blog: "Blog & Panduan Seduh",
  locations: "Lokasi Outlet & Roastery",
  ratings: "Rating & Ulasan",
  "ai-barista": "AI Barista Sommelier",
  wishlist: "Daftar Wishlist",
  "auth-modal": "Portal Autentikasi",
};

const getSessionId = (): string => {
  try {
    const existing = sessionStorage.getItem("coffeeverse_session_id");
    if (existing) return existing;
    const created = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem("coffeeverse_session_id", created);
    return created;
  } catch {
    return `sess-${Date.now()}`;
  }
};

const getDeviceLabel = (): string => {
  if (typeof navigator === "undefined") return "Web Browser";
  const ua = navigator.userAgent || "";
  const isMobile = /Mobile|Android|iPhone|iPad/i.test(ua);
  const browser = /Edg/i.test(ua)
    ? "Edge"
    : /Chrome/i.test(ua)
    ? "Chrome"
    : /Firefox/i.test(ua)
    ? "Firefox"
    : /Safari/i.test(ua)
    ? "Safari"
    : "Browser";
  return `${isMobile ? "Mobile" : "Desktop"} ${browser}`;
};

const INITIAL_FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Pengiriman",
    question: "Berapa lama estimasi pengiriman pesanan kopi di CoffeeVerse?",
    answer: "Untuk pengiriman Instant (GoSend/GrabExpress), pesanan sampai dalam 30–60 menit dari outlet terdekat. Untuk kurir Reguler & Kargo ke seluruh Indonesia, estimasi pengiriman adalah 1–3 hari kerja dengan kemasan khusus ter-seal kedap udara agar aroma kopi tetap terjaga.",
    order: 1,
    status: "Published",
    createdAt: "2026-07-29T20:00:00.000Z",
    updatedAt: "2026-07-29T20:00:00.000Z",
    metaTitle: "Estimasi Pengiriman Kopi",
    metaDescription: "Pelajari durasi pengiriman instant & reguler CoffeeVerse",
    keywords: "pengiriman, kopi, instan, durasi"
  },
  {
    id: "faq-2",
    category: "Pengiriman",
    question: "Apakah biji kopi dijamin segar saat sampai di alamat saya?",
    answer: "Tentu saja! Semua biji kopi disangrai fresh (Roast Date transparan tidak lebih dari 7–14 hari saat dikirim). Kami menggunakan kemasan aluminum pouch berkualitas tinggi dengan one-way degassing valve sehingga gas CO2 alami kopi bisa keluar tanpa membiarkan udara luar masuk.",
    order: 2,
    status: "Published",
    createdAt: "2026-07-29T20:00:00.000Z",
    updatedAt: "2026-07-29T20:00:00.000Z",
    metaTitle: "Kesegaran Biji Kopi",
    metaDescription: "Bagaimana CoffeeVerse menjamin kesegaran biji kopi kiriman",
    keywords: "biji kopi, segar, fresh, kemasan, valve"
  },
  {
    id: "faq-3",
    category: "Tips Menyeduh",
    question: "Bagaimana cara menentukan ukuran gilingan (Grind Size) yang tepat?",
    answer: "Gunakan panduan ini: Extra Fine untuk Espresso & Tubruk, Medium-Fine untuk V60 & Pour Over, Medium-Coarse untuk AeroPress & Drip Bag, serta Coarse untuk French Press & Cold Brew. Anda juga bisa meminta bantuan AI Barista kami untuk rekomendasi rasio air!",
    order: 3,
    status: "Published",
    createdAt: "2026-07-29T20:00:00.000Z",
    updatedAt: "2026-07-29T20:00:00.000Z",
    metaTitle: "Panduan Grind Size Kopi",
    metaDescription: "Cara menentukan ukuran gilingan kopi giling sesuai metode",
    keywords: "grind size, ukuran gilingan, v60, espresso"
  },
  {
    id: "faq-4",
    category: "Tips Menyeduh",
    question: "Berapa rasio kopi dan air (Brew Ratio) ideal untuk manual brew V60?",
    answer: "Rasio standar gold cup yang disarankan adalah 1:15 (misalnya 15 gram kopi giling medium diseduh dengan 225 ml air panas bersuhu 90°C–92°C). Seduh perlahan secara melingkar selama 2.5 hingga 3 menit untuk ekstraksi rasa manis dan keasaman yang seimbang.",
    order: 4,
    status: "Published",
    createdAt: "2026-07-29T20:00:00.000Z",
    updatedAt: "2026-07-29T20:00:00.000Z",
    metaTitle: "Rasio Menyeduh V60",
    metaDescription: "Panduan rasio menyeduh kopi manual brew emas 1:15",
    keywords: "rasio seduh, brew ratio, v60, manual brew"
  },
  {
    id: "faq-5",
    category: "Keuntungan Member",
    question: "Apa saja keuntungan menjadi member CoffeeVerse Club?",
    answer: "Setiap transaksi kelipatan Rp 10.000 berhak mendapatkan 10 Reward Points. Poin ini dapat ditukarkan dengan voucher diskon checkout, merchandise roastery eksklusif, hingga promo ulang tahun. Member juga mendapat prioritas memesan biji kopi edisi terbatas (Limited Reserve).",
    order: 5,
    status: "Published",
    createdAt: "2026-07-29T20:00:00.000Z",
    updatedAt: "2026-07-29T20:00:00.000Z",
    metaTitle: "Loyalty Program CoffeeVerse",
    metaDescription: "Daftar benefit dan keuntungan eksklusif member premium",
    keywords: "member, reward points, diskon, loyalty"
  }
];

const INITIAL_CMS_STORES: CmsStore[] = [
  {
    id: "st-1",
    name: "CoffeeVerse Flagship Senopati",
    photo: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
    banner: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
    address: "Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.2538139556885!2d106.8065225757718!3d-6.2302302610111195!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f14ff42813fb%3A0x6b568beffbe88eb2!2sJl.%20Senopati%2C%20Kebayoran%20Baru%2C%20Jakarta%20Selatan!5e0!3m2!1sid!2sid!4v1700000000000",
    phone: "(021) 7280-9988",
    whatsapp: "+6281234567890",
    email: "senopati@coffeeverse.com",
    hours: "07:00 - 22:00 WIB",
    description: "Flagship store pertama kami dengan laboratorium seduh manual lengkap, open bar roasting, area taman outdoor yang sejuk, serta VIP meeting room.",
    isDriveThru: true,
    hasSeating: true,
    status: "Published",
    metaTitle: "Outlet Flagship Senopati - CoffeeVerse",
    metaDescription: "Kunjungi CoffeeVerse Senopati untuk manual brew & roastery",
    keywords: "cafe, senopati, roastery, drive-thru"
  },
  {
    id: "st-2",
    name: "CoffeeVerse Boutique SCBD Pacific Place",
    photo: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80",
    banner: "https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=1200&q=80",
    address: "Ground Floor GF-12, Pacific Place Mall, SCBD",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.2657354972323!2d106.80749007577174!3d-6.228639960995874!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f156d9ee7ec7%3A0x89e2101df60840b3!2sPacific%20Place!5e0!3m2!1sid!2sid!4v1700000000001",
    phone: "(021) 5150-1122",
    whatsapp: "+6281234567891",
    email: "scbd@coffeeverse.com",
    hours: "08:00 - 21:00 WIB",
    description: "Konsep butik espresso bar minimalis mewah yang cocok untuk pertemuan bisnis, remote working santai, serta pengambilan kopi grab-and-go para profesional SCBD.",
    isDriveThru: false,
    hasSeating: true,
    status: "Published",
    metaTitle: "Outlet Boutique SCBD - CoffeeVerse",
    metaDescription: "Kopi espresso premium di Pacific Place SCBD",
    keywords: "scbd, pacific place, espresso bar, mall"
  },
  {
    id: "st-3",
    name: "CoffeeVerse Roastery & Lab Bandara Soekarno-Hatta T3",
    photo: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
    banner: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1200&q=80",
    address: "Terminal 3 Departure Gate 12, Soekarno-Hatta Airport",
    city: "Tangerang",
    province: "Banten",
    mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15868.046903672023!2d106.6508933!3d-6.1256037!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e6a003f9dc21b19%3A0xe5a73e6bcf12ea66!2sBandara%20Soekarno-Hatta!5e0!3m2!1sid!2sid!4v1700000000002",
    phone: "(021) 5508-3344",
    whatsapp: "+6281234567892",
    email: "airport-t3@coffeeverse.com",
    hours: "24 Jam Nonstop",
    description: "Hadir menemani perjalanan udara Anda dengan roasting lab mandiri di tempat. Anda dapat memesan kopi drip bag custom dan mencicipi micro-lot spesial dari petani kami sembari menunggu boarding.",
    isDriveThru: false,
    hasSeating: true,
    status: "Published",
    metaTitle: "CoffeeVerse Bandara Soekarno Hatta T3",
    metaDescription: "Nikmati kopi specialty 24 jam di Terminal 3 Bandara Soetta",
    keywords: "bandara, terminal 3, soekarno-hatta, 24 jam"
  }
];

const INITIAL_STORIES: OurStoryEvent[] = [
  {
    id: "st-story-1",
    year: 2018,
    title: "CoffeeVerse Didirikan",
    subtitle: "Awal Mula Sebuah Mimpi",
    content: "CoffeeVerse dimulai dari sebuah garasi kecil di Bandung. Berbekal mesin roaster mini buatan lokal berkapasitas 1kg, kami berkomitmen menyajikan keunikan kopi single origin dari Sumatra dan Jawa secara jujur & transparan.",
    photo: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    status: "Published",
    metaTitle: "Sejarah Pendirian CoffeeVerse",
    metaDescription: "Bagaimana CoffeeVerse bermula di tahun 2018",
    keywords: "pendirian, sejarah, garasi, bandung"
  },
  {
    id: "st-story-2",
    year: 2020,
    title: "Membuka Roastery Pertama",
    subtitle: "Konsistensi Sangrai Presisi",
    content: "Melihat antusiasme komunitas, kami membuka micro-roastery modern pertama kami. Di sinilah kami mulai menerapkan diagram profil sangrai digital dengan sensor suhu presisi guna menjamin cita rasa yang seragam di setiap cangkir.",
    photo: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=80",
    status: "Published",
    metaTitle: "Roastery Pertama CoffeeVerse",
    metaDescription: "Ekspansi roastery modern CoffeeVerse di tahun 2020",
    keywords: "roastery, sangrai, mesin kopi, modern"
  },
  {
    id: "st-story-3",
    year: 2022,
    title: "Membuka Cabang Baru & Kemitraan Tani",
    subtitle: "Kolaborasi Fair Trade",
    content: "Kami meresmikan flagship outlet pertama di Jakarta serta memperluas jangkauan kerja sama langsung dengan 40 kelompok tani lokal. Kami berkomitmen memberikan harga beli 30% di atas harga pasar standar guna menyokong kesejahteraan petani.",
    photo: "https://images.unsplash.com/photo-1527960659366-43a64736f16f?auto=format&fit=crop&w=800&q=80",
    status: "Published",
    metaTitle: "Membuka Cabang & Fair Trade",
    metaDescription: "Misi sosial kemitraan langsung dengan petani lokal kopi Indonesia",
    keywords: "cabang baru, kolaborasi, fair trade, petani"
  },
  {
    id: "st-story-4",
    year: 2025,
    title: "Ekspansi Nasional & AI Recommendation",
    subtitle: "Teknologi Menemui Tradisi",
    content: "Dengan dibukanya 10 outlet baru secara nasional, kami meluncurkan fitur AI Barista yang membantu pelanggan meracik resep dan mencari profil biji kopi kegemaran mereka secara personal dan edukatif.",
    photo: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    status: "Published",
    metaTitle: "Ekspansi Nasional CoffeeVerse",
    metaDescription: "Inovasi AI Barista dan ekspansi nasional di tahun 2025",
    keywords: "ekspansi, teknologi, ai barista, masa depan"
  }
];

const INITIAL_CMS_AUDIT_LOGS: CmsAuditLog[] = [
  { id: "cms-log-1", timestamp: "29 Jul 2026, 15:30", adminEmail: "admin@coffeeverse.com", action: "PUBLISH_FAQ", details: "Mempublikasikan FAQ 'Estimasi Pengiriman Kopi'" },
  { id: "cms-log-2", timestamp: "29 Jul 2026, 16:45", adminEmail: "admin@coffeeverse.com", action: "ADD_LOCATION", details: "Menambahkan lokasi outlet baru 'CoffeeVerse Flagship Senopati'" },
  { id: "cms-log-3", timestamp: "29 Jul 2026, 17:10", adminEmail: "admin@coffeeverse.com", action: "UPDATE_STORY", details: "Memperbarui linimasa cerita tahun 2025" }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentViewState] = useState<ViewTab>(() => {
    if (typeof window !== "undefined") {
      const fromUrl = resolveViewFromPath(window.location.pathname);
      if (fromUrl) return fromUrl;
    }
    return loadStorage("coffeeverse_currentView", "home");
  });
  const setCurrentView = React.useCallback((view: ViewTab, fromRouter = false) => {
    setCurrentViewState(view);
    if (!fromRouter && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("coffeeverse:navigate", { detail: { view } }));
    }
  }, []);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => loadStorage("coffeeverse_selectedProductId", "c1"));
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(() => loadStorage("coffeeverse_selectedOrderId", "ord-1001"));

  const [role, setRole] = useState<Role>(() => loadStorage("coffeeverse_role", "customer"));
  const [language, setLanguage] = useState<Language>(() => loadStorage("coffeeverse_language", "ID"));
  const [currency, setCurrency] = useState<Currency>(() => loadStorage("coffeeverse_currency", "IDR"));
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => loadStorage("coffeeverse_isDarkMode", false));

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("all");

  // Multi-user state & isolated storage
  const [deletedUserIds, setDeletedUserIds] = useState<string[]>(() =>
    loadStorage("coffeeverse_deletedUserIds", [])
  );
  const firestoreUserIdsRef = useRef<Set<string>>(new Set());
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => {
    const initialDeleted = new Set<string>(loadStorage("coffeeverse_deletedUserIds", []));
    const loaded = loadStorage<UserProfile[]>("coffeeverse_allUsers", INITIAL_ALL_USERS);
    return loaded.filter((u) => !initialDeleted.has(u.id));
  });
  const [user, setUser] = useState<UserProfile | null>(() => loadStorage("coffeeverse_user", null));
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isSyncingFirestore, setIsSyncingFirestore] = useState<boolean>(false);
  const [toastNotification, setToastNotification] = useState<{
    id?: string;
    title?: string;
    message: string;
    type?: string;
  } | null>(null);
  const [userCarts, setUserCarts] = useState<Record<string, CartItem[]>>(() => loadStorage("coffeeverse_userCarts", { "usr-101": [] }));
  const [userWishlists, setUserWishlists] = useState<Record<string, string[]>>(() => loadStorage("coffeeverse_userWishlists", { "usr-101": ["c1", "c3"] }));
  const [activityLogs, setActivityLogs] = useState<UserActivityLog[]>(() => loadStorage("coffeeverse_activityLogs", [
    { id: "act-1", userId: "usr-101", action: "USER_LOGIN", description: "Login dari Perangkat Mobile Chrome", timestamp: "2026-07-29T11:30:00.000Z" },
    { id: "act-2", userId: "usr-101", action: "PLACE_ORDER", description: "Membuat Pesanan CV-20260729-0891", timestamp: "2026-07-29T07:30:00.000Z" },
  ]));
  const [livePresences, setLivePresences] = useState<SitePresence[]>(() =>
    loadStorage("coffeeverse_livePresences", [])
  );

  const [products, setProducts] = useState<Product[]>(() => loadStorage("coffeeverse_products", MOCK_PRODUCTS));
  const [categories, setCategories] = useState<Category[]>(() => loadStorage("coffeeverse_categories", MOCK_CATEGORIES));
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => loadStorage("coffeeverse_appliedCoupon", null));
  const [allOrders, setAllOrders] = useState<Order[]>(() => loadStorage("coffeeverse_orders", MOCK_ORDERS));
  const [reviews, setReviews] = useState<Review[]>(() => loadStorage("coffeeverse_reviews", MOCK_REVIEWS));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadStorage("coffeeverse_coupons", MOCK_COUPONS));
  const [notifications, setNotifications] = useState<AppNotification[]>(() => loadStorage("coffeeverse_notifications", MOCK_NOTIFICATIONS));
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<NewsletterSubscriber[]>(() =>
    loadStorage("coffeeverse_newsletterSubscribers", [
      { id: "sub-1", email: "budi.santoso@gmail.com", subscribedAt: "28 Jul 2026, 14:30", source: "Website Footer" },
      { id: "sub-2", email: "siti.rahmawati@yahoo.com", subscribedAt: "29 Jul 2026, 09:15", source: "Website Footer" },
    ])
  );

  const [cmsFaqs, setCmsFaqs] = useState<FaqItem[]>(() => loadStorage("coffeeverse_cmsFaqs", INITIAL_FAQ_ITEMS));
  const [cmsStores, setCmsStores] = useState<CmsStore[]>(() => loadStorage("coffeeverse_cmsStores", INITIAL_CMS_STORES));
  const [cmsStories, setCmsStories] = useState<OurStoryEvent[]>(() => loadStorage("coffeeverse_cmsStories", INITIAL_STORIES));
  const [cmsAuditLogs, setCmsAuditLogs] = useState<CmsAuditLog[]>(() => loadStorage("coffeeverse_cmsAuditLogs", INITIAL_CMS_AUDIT_LOGS));
  const [cmsBlogs, setCmsBlogs] = useState<BlogPost[]>(() => loadStorage("coffeeverse_cmsBlogs", MOCK_BLOGS));
  const [selectedBlogPostId, setSelectedBlogPostId] = useState<string | null>(() => loadStorage("coffeeverse_selectedBlogPostId", null));

  // Sync state to localStorage on every change
  useEffect(() => { saveStorage("coffeeverse_deletedUserIds", deletedUserIds); }, [deletedUserIds]);
  useEffect(() => { saveStorage("coffeeverse_allUsers", allUsers); }, [allUsers]);
  useEffect(() => { saveStorage("coffeeverse_userCarts", userCarts); }, [userCarts]);
  useEffect(() => { saveStorage("coffeeverse_userWishlists", userWishlists); }, [userWishlists]);
  useEffect(() => { saveStorage("coffeeverse_activityLogs", activityLogs); }, [activityLogs]);
  useEffect(() => { saveStorage("coffeeverse_livePresences", livePresences); }, [livePresences]);

  useEffect(() => { saveStorage("coffeeverse_cmsFaqs", cmsFaqs); }, [cmsFaqs]);
  useEffect(() => { saveStorage("coffeeverse_cmsStores", cmsStores); }, [cmsStores]);
  useEffect(() => { saveStorage("coffeeverse_cmsStories", cmsStories); }, [cmsStories]);
  useEffect(() => { saveStorage("coffeeverse_cmsAuditLogs", cmsAuditLogs); }, [cmsAuditLogs]);
  useEffect(() => { saveStorage("coffeeverse_cmsBlogs", cmsBlogs); }, [cmsBlogs]);
  useEffect(() => { saveStorage("coffeeverse_selectedBlogPostId", selectedBlogPostId); }, [selectedBlogPostId]);

  useEffect(() => {
    saveStorage("coffeeverse_currentView", currentView);
  }, [currentView]);
  useEffect(() => { saveStorage("coffeeverse_selectedProductId", selectedProductId); }, [selectedProductId]);
  useEffect(() => { saveStorage("coffeeverse_selectedOrderId", selectedOrderId); }, [selectedOrderId]);
  useEffect(() => { saveStorage("coffeeverse_role", role); }, [role]);
  useEffect(() => { saveStorage("coffeeverse_language", language); }, [language]);
  useEffect(() => { saveStorage("coffeeverse_currency", currency); }, [currency]);
  useEffect(() => { saveStorage("coffeeverse_isDarkMode", isDarkMode); }, [isDarkMode]);
  useEffect(() => { saveStorage("coffeeverse_user", user); }, [user]);
  useEffect(() => { saveStorage("coffeeverse_products", products); }, [products]);
  useEffect(() => { saveStorage("coffeeverse_categories", categories); }, [categories]);
  useEffect(() => { saveStorage("coffeeverse_appliedCoupon", appliedCoupon); }, [appliedCoupon]);
  useEffect(() => { saveStorage("coffeeverse_orders", allOrders); }, [allOrders]);
  useEffect(() => { saveStorage("coffeeverse_reviews", reviews); }, [reviews]);
  useEffect(() => { saveStorage("coffeeverse_coupons", coupons); }, [coupons]);
  useEffect(() => { saveStorage("coffeeverse_notifications", notifications); }, [notifications]);
  useEffect(() => { saveStorage("coffeeverse_newsletterSubscribers", newsletterSubscribers); }, [newsletterSubscribers]);

  // Real-time synchronization across browser tabs
  useEffect(() => {
    const SYNCED_KEYS = new Set([
      "coffeeverse_allUsers",
      "coffeeverse_deletedUserIds",
      "coffeeverse_user",
      "coffeeverse_userCarts",
      "coffeeverse_userWishlists",
      "coffeeverse_activityLogs",
      "coffeeverse_livePresences",
      "coffeeverse_products",
      "coffeeverse_categories",
      "coffeeverse_appliedCoupon",
      "coffeeverse_orders",
      "coffeeverse_reviews",
      "coffeeverse_coupons",
      "coffeeverse_notifications",
      "coffeeverse_newsletterSubscribers",
      "coffeeverse_cmsFaqs",
      "coffeeverse_cmsStores",
      "coffeeverse_cmsStories",
      "coffeeverse_cmsAuditLogs",
      "coffeeverse_cmsBlogs",
      "coffeeverse_selectedBlogPostId",
      "coffeeverse_role",
      "coffeeverse_isDarkMode",
    ]);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.storageArea && e.storageArea !== window.localStorage) return;
      if (!e.key || !SYNCED_KEYS.has(e.key) || e.newValue === null || e.newValue === "") return;
      try {
        const parsed = JSON.parse(e.newValue);
        switch (e.key) {
          case "coffeeverse_allUsers": setAllUsers(parsed); break;
          case "coffeeverse_deletedUserIds": setDeletedUserIds(Array.isArray(parsed) ? parsed : []); break;
          case "coffeeverse_user": setUser(parsed); break;
          case "coffeeverse_userCarts": setUserCarts(parsed); break;
          case "coffeeverse_userWishlists": setUserWishlists(parsed); break;
          case "coffeeverse_activityLogs": setActivityLogs(parsed); break;
          case "coffeeverse_livePresences": setLivePresences(parsed); break;
          case "coffeeverse_products": setProducts(parsed); break;
          case "coffeeverse_categories": setCategories(parsed); break;
          case "coffeeverse_appliedCoupon": setAppliedCoupon(parsed); break;
          case "coffeeverse_orders": setAllOrders(parsed); break;
          case "coffeeverse_reviews": setReviews(parsed); break;
          case "coffeeverse_coupons": setCoupons(parsed); break;
          case "coffeeverse_notifications": setNotifications(parsed); break;
          case "coffeeverse_newsletterSubscribers": setNewsletterSubscribers(parsed); break;
          case "coffeeverse_cmsFaqs": setCmsFaqs(parsed); break;
          case "coffeeverse_cmsStores": setCmsStores(parsed); break;
          case "coffeeverse_cmsStories": setCmsStories(parsed); break;
          case "coffeeverse_cmsAuditLogs": setCmsAuditLogs(parsed); break;
          case "coffeeverse_cmsBlogs": setCmsBlogs(parsed); break;
          case "coffeeverse_selectedBlogPostId": setSelectedBlogPostId(parsed); break;
          case "coffeeverse_role": setRole(parsed); break;
          case "coffeeverse_isDarkMode": setIsDarkMode(parsed); break;
        }
      } catch (err) {
        console.warn("Skipping malformed storage sync value for", e.key, err);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Sync dark mode class to html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const syncedProfile = await syncFirebaseUserProfile(fbUser);
          setUser(syncedProfile);
          setRole(syncedProfile.role);
          saveStorage("coffeeverse_user", syncedProfile);
          saveStorage("coffeeverse_role", syncedProfile.role);
          setAllUsers((prev) => {
            const exists = prev.some((u) => u.id === syncedProfile.id);
            const next = exists
              ? prev.map((u) => (u.id === syncedProfile.id ? { ...u, ...syncedProfile } : u))
              : [syncedProfile, ...prev];
            saveStorage("coffeeverse_allUsers", next);
            return next;
          });
        } catch (err) {
          console.warn("Firebase user sync skipped:", err);
        }
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Real-time public catalog & CMS sync from Firestore (keeps local fallback if collection is empty)
  useEffect(() => {
    setIsSyncingFirestore(true);
    const isAdminSession = Boolean(firebaseUser && role === "admin");

    const unsubscribe = subscribePublicCatalog(isAdminSession, {
      onProducts: (fsProducts) => {
        setIsSyncingFirestore(false);
        if (fsProducts.length === 0) return;
        setProducts((prev) => {
          const merged = new Map<string, Product>();
          prev.forEach((p) => merged.set(p.id, p));
          fsProducts.forEach((fp) => {
            if (!fp.id) return;
            const base = merged.get(fp.id);
            const raw = fp as Record<string, unknown>;
            merged.set(fp.id, {
              ...(base || {
                id: fp.id,
                name: String(fp.name || "CoffeeVerse Blend"),
                slug: String(fp.slug || fp.id),
                categoryId: "cat-1",
                categorySlug: (fp.categorySlug || "espresso") as Product["categorySlug"],
                brand: String(fp.brand || "CoffeeVerse"),
                price: Number(fp.price || 45000),
                stock: Number(fp.stock || 20),
                sku: `CV-${fp.id.toUpperCase()}`,
                barcode: `899000${fp.id}`,
                weightGrams: 250,
                description: String(fp.description || ""),
                thumbnail: String(fp.thumbnail || ""),
                gallery: [],
                rating: Number(fp.rating || 4.8),
                reviewCount: Number(fp.reviewCount || 0),
                totalSold: 0,
                isActive: true,
              }),
              ...fp,
              roastingLevel: (raw.roastLevel as Product["roastingLevel"]) || base?.roastingLevel,
            });
          });
          return Array.from(merged.values());
        });
      },
      onFaqs: (fsFaqs) => {
        if (fsFaqs.length > 0) setCmsFaqs(fsFaqs);
      },
      onStores: (fsStores) => {
        if (fsStores.length > 0) setCmsStores(fsStores);
      },
      onStories: (fsStories) => {
        if (fsStories.length > 0) setCmsStories(fsStories);
      },
      onBlogs: (fsBlogs) => {
        if (fsBlogs.length > 0) setCmsBlogs(fsBlogs);
      },
      onCoupons: (fsCoupons) => {
        if (fsCoupons.length === 0) return;
        setCoupons((prev) => {
          const byId = new Map<string, Coupon>(prev.map((c) => [c.id, c]));
          fsCoupons.forEach((c) => {
            if (!c.id) return;
            const raw = c as unknown as Record<string, unknown>;
            const existing = byId.get(c.id);
            byId.set(c.id, {
              id: c.id,
              code: c.code || existing?.code || "PROMO",
              description: c.description || existing?.description || "",
              type: (c.type || (raw.discountType === "fixed" ? "fixed" : existing?.type || "percentage")) as Coupon["type"],
              value: Number(c.value ?? existing?.value ?? 10),
              minPurchase: Number(c.minPurchase ?? raw.minOrder ?? existing?.minPurchase ?? 0),
              maxDiscount: Number(c.maxDiscount ?? existing?.maxDiscount ?? 0),
              expirationDate: c.expirationDate || existing?.expirationDate || "2027-12-31",
              usageCount: Number(c.usageCount ?? existing?.usageCount ?? 0),
              usageLimit: Number(c.usageLimit ?? existing?.usageLimit ?? 1000),
              isActive: typeof c.isActive === "boolean" ? c.isActive : (existing?.isActive ?? true),
            });
          });
          return Array.from(byId.values());
        });
      },
    });

    const fallbackTimer = window.setTimeout(() => setIsSyncingFirestore(false), 1500);
    return () => {
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, [firebaseUser, role]);

  // Real-time public reviews & admin replies sync (works with or without login)
  useEffect(() => {
    const unsubscribe = subscribePublicReviews((fsReviews) => {
      if (fsReviews.length === 0) return;
      setReviews((prev) => {
        const byId = new Map<string, Review>();
        prev.forEach((r) => byId.set(r.id, r));
        fsReviews.forEach((fr) => {
          const existing = byId.get(fr.id);
          byId.set(fr.id, {
            ...existing,
            ...fr,
            photos: fr.photos || existing?.photos,
          });
        });
        return Array.from(byId.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
    });
    return () => unsubscribe();
  }, []);

  // Authenticated real-time listeners (User profile, Orders, Admin collections) gated on authReady && firebaseUser
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const isAdminSession = role === "admin";
    const unsubs: Array<() => void> = [];

    unsubs.push(
      subscribeUserProfile(firebaseUser, isAdminSession, (liveProfile) => {
        setUser((prev) => {
          const merged: UserProfile = {
            ...(prev && prev.id === liveProfile.id ? prev : {}),
            ...liveProfile,
            role: isAdminSession ? "admin" : liveProfile.role,
          };
          saveStorage("coffeeverse_user", merged);
          return merged;
        });
        setAllUsers((prev) => {
          const exists = prev.some((u) => u.id === liveProfile.id);
          const next = exists
            ? prev.map((u) => (u.id === liveProfile.id ? { ...u, ...liveProfile } : u))
            : [liveProfile, ...prev];
          saveStorage("coffeeverse_allUsers", next);
          return next;
        });
      })
    );

    unsubs.push(
      subscribeOrders(firebaseUser.uid, isAdminSession, (fsOrders) => {
        if (fsOrders.length === 0) return;
        setAllOrders((prev) => {
          const byId = new Map<string, Order>();
          prev.forEach((o) => byId.set(o.id, o));
          fsOrders.forEach((fo) => byId.set(fo.id, fo));
          return Array.from(byId.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
      })
    );

    if (isAdminSession) {
      unsubs.push(
        subscribeAdminUsers((fsUsers) => {
          const nextFsIds = new Set(fsUsers.map((u) => u.id));
          const prevFsIds = firestoreUserIdsRef.current;
          const deletedInDbIds = new Set<string>();
          prevFsIds.forEach((id) => {
            if (!nextFsIds.has(id)) deletedInDbIds.add(id);
          });
          firestoreUserIdsRef.current = nextFsIds;

          const localDeleted = new Set<string>(loadStorage("coffeeverse_deletedUserIds", []));
          setAllUsers((prev) => {
            const byId = new Map<string, UserProfile>();
            prev.forEach((u) => {
              if (!deletedInDbIds.has(u.id) && !localDeleted.has(u.id)) {
                byId.set(u.id, u);
              }
            });
            fsUsers.forEach((fu) => {
              byId.set(fu.id, { ...(byId.get(fu.id) || {}), ...fu });
            });
            const merged = Array.from(byId.values());
            saveStorage("coffeeverse_allUsers", merged);
            return merged;
          });
        })
      );
      unsubs.push(
        subscribeAdminNewsletter((fsSubs) => {
          if (fsSubs.length === 0) return;
          setNewsletterSubscribers((prev) => {
            const byEmail = new Map<string, NewsletterSubscriber>();
            prev.forEach((s) => byEmail.set(s.email.toLowerCase(), s));
            fsSubs.forEach((s) => byEmail.set(s.email.toLowerCase(), s));
            return Array.from(byEmail.values());
          });
        })
      );
      unsubs.push(
        subscribeSitePresence((fsPresences) => {
          if (fsPresences.length === 0) return;
          setLivePresences((prev) => {
            const bySid = new Map<string, SitePresence>();
            prev.forEach((p) => bySid.set(p.sessionId, p));
            fsPresences.forEach((fp) => bySid.set(fp.sessionId, fp));
            return Array.from(bySid.values())
              .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
              .slice(0, 30);
          });
        })
      );
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, firebaseUser, role]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  // Helper for logging user activities (always store valid ISO timestamp)
  const logUserActivity = useCallback((userId: string, action: string, description: string) => {
    const nowIso = new Date().toISOString();
    const newLog: UserActivityLog = {
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      action,
      description,
      timestamp: nowIso,
    };
    setActivityLogs((prev) => {
      const top = prev[0];
      if (
        top &&
        top.userId === userId &&
        top.action === action &&
        top.description === description &&
        Date.now() - new Date(top.timestamp).getTime() < 8000
      ) {
        return prev;
      }
      return [newLog, ...prev].slice(0, 100);
    });
  }, []);

  // Real-time Website Open, Page Navigation & Heartbeat Presence Tracker
  const sessionIdRef = React.useRef<string>(getSessionId());
  const hasRecordedInitialOpenRef = React.useRef<boolean>(false);
  const lastRemoteSyncRef = React.useRef<number>(0);
  const lastUserSyncRef = React.useRef<number>(0);
  const userRef = React.useRef<UserProfile | null>(user);
  const firebaseUserRef = React.useRef<FirebaseUser | null>(firebaseUser);
  const roleRef = React.useRef<Role>(role);
  const currentViewRef = React.useRef<ViewTab>(currentView);

  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { firebaseUserRef.current = firebaseUser; }, [firebaseUser]);
  useEffect(() => { roleRef.current = role; }, [role]);
  useEffect(() => { currentViewRef.current = currentView; }, [currentView]);

  const recordPresencePulse = useCallback(
    (
      reason: "open" | "navigate" | "focus" | "heartbeat" | "leave",
      overrideAction?: string
    ) => {
      const activeUser = userRef.current;
      const fbUser = firebaseUserRef.current;
      const activeRole = roleRef.current;
      const view = currentViewRef.current;
      const pageLabel = VIEW_LABELS[view] || "Beranda Utama";
      const nowIso = new Date().toISOString();
      const online = reason !== "leave";
      const sid = sessionIdRef.current;
      const device = getDeviceLabel();

      const actionText =
        overrideAction ||
        (reason === "open"
          ? `Membuka website CoffeeVerse (${pageLabel})`
          : reason === "navigate"
          ? `Membuka halaman ${pageLabel}`
          : reason === "focus"
          ? `Aktif kembali di ${pageLabel}`
          : reason === "leave"
          ? `Meninggalkan / menutup tab (${pageLabel})`
          : `Sedang aktif di ${pageLabel}`);

      const userType: SitePresence["userType"] = activeUser
        ? activeRole === "admin"
          ? "admin"
          : "customer"
        : "guest";

      const presenceEntry: SitePresence = {
        id: sid,
        sessionId: sid,
        userId: activeUser?.id,
        displayName: activeUser?.name || "Pengunjung Website",
        userType,
        currentPage: pageLabel,
        lastAction: actionText,
        deviceLabel: device,
        isOnline: online,
        openedAt: nowIso,
        updatedAt: nowIso,
      };

      setLivePresences((prev) => {
        const existing = prev.find((p) => p.sessionId === sid);
        const mergedEntry: SitePresence = {
          ...presenceEntry,
          openedAt: existing?.openedAt || nowIso,
        };
        const next = [mergedEntry, ...prev.filter((p) => p.sessionId !== sid)].slice(0, 30);
        saveStorage("coffeeverse_livePresences", next);
        return next;
      });

      if (activeUser) {
        const userPatch = {
          isOnline: online,
          lastLogin: nowIso,
          lastActiveAt: nowIso,
          lastActivityPage: pageLabel,
          lastActivityDesc: actionText,
        };
        setUser((prev) => {
          if (!prev || prev.id !== activeUser.id) return prev;
          const updated = { ...prev, ...userPatch };
          saveStorage("coffeeverse_user", updated);
          return updated;
        });
        setAllUsers((prev) => {
          const next = prev.map((u) => (u.id === activeUser.id ? { ...u, ...userPatch } : u));
          saveStorage("coffeeverse_allUsers", next);
          return next;
        });

        if (reason === "open" || reason === "navigate") {
          logUserActivity(
            activeUser.id,
            reason === "open" ? "SITE_OPEN" : "PAGE_VIEW",
            actionText
          );
        }

        const nowMs = Date.now();
        const shouldSyncUserDoc =
          reason === "open" ||
          reason === "navigate" ||
          reason === "leave" ||
          nowMs - lastUserSyncRef.current >= 45_000;

        if (
          shouldSyncUserDoc &&
          fbUser &&
          fbUser.emailVerified &&
          fbUser.uid === activeUser.id
        ) {
          lastUserSyncRef.current = nowMs;
          updateUserPresenceInFirestore(activeUser.id, {
            isOnline: online,
            lastActiveAt: nowIso,
            lastActivityPage: pageLabel,
            lastActivityDesc: actionText,
          });
        }
      }

      const nowMs = Date.now();
      const shouldSyncSitePresence =
        reason === "open" ||
        reason === "navigate" ||
        reason === "leave" ||
        nowMs - lastRemoteSyncRef.current >= 30_000;

      if (shouldSyncSitePresence) {
        lastRemoteSyncRef.current = nowMs;
        upsertSitePresenceInFirestore({
          sessionId: sid,
          userId: activeUser?.id,
          displayName: activeUser?.name || "Pengunjung Website",
          userType,
          currentPage: pageLabel,
          lastAction: actionText,
          deviceLabel: device,
          isOnline: online,
        });
      }
    },
    [logUserActivity]
  );

  // Trigger immediately when website opens & whenever user navigates between views or logs in
  useEffect(() => {
    if (!hasRecordedInitialOpenRef.current) {
      hasRecordedInitialOpenRef.current = true;
      recordPresencePulse("open");
    } else {
      recordPresencePulse("navigate");
    }
  }, [currentView, user?.id, recordPresencePulse]);

  // Lifecycle listeners: visibilitychange, focus, pagehide & 30s active heartbeat
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        recordPresencePulse("focus");
      } else {
        recordPresencePulse("leave");
      }
    };
    const handleFocus = () => recordPresencePulse("focus");
    const handlePageHide = () => recordPresencePulse("leave");

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("pagehide", handlePageHide);

    const heartbeatId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        recordPresencePulse("heartbeat");
      }
    }, 30_000);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("pagehide", handlePageHide);
      window.clearInterval(heartbeatId);
    };
  }, [recordPresencePulse]);

  // Profile completion calculation
  const getUserProfileCompletion = (u: UserProfile): number => {
    let score = 0;
    if (u.name) score += 20;
    if (u.email) score += 20;
    if (u.phone) score += 20;
    if (u.avatar) score += 15;
    if (u.addresses && u.addresses.length > 0) score += 15;
    if (u.bio || u.birthday || u.gender) score += 10;
    return Math.min(100, score);
  };

  // Derived current user isolated cart & wishlist
  const activeUserId = user?.id || "guest";
  const cart = userCarts[activeUserId] || [];
  const wishlistIds = userWishlists[activeUserId] || [];

  // Derived isolated orders for customer
  const orders = role === "admin" ? allOrders : (user ? allOrders.filter((o) => o.userId === user.id) : []);

  // Currency Formatter
  const formatPrice = (amountInIDR: number) => {
    if (currency === "USD") {
      const usdVal = amountInIDR / 16000;
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(usdVal);
    }
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amountInIDR);
  };

  // Auth Methods
  const login = (email: string, pass: string, targetRole?: Role): { success: boolean; message: string } => {
    const cleanEmail = email.trim().toLowerCase();

    // Check Admin Target
    if (targetRole === "admin" || cleanEmail.includes("admin")) {
      const adminObj = allUsers.find((u) => u.role === "admin") || MOCK_ADMIN;

      if (adminObj.status === "Suspended") {
        return { success: false, message: "Akun Administrator ini sedang ditangguhkan." };
      }
      if (adminObj.status === "Banned") {
        return { success: false, message: "Akun Administrator ini telah diblokir." };
      }

      const nowIso = new Date().toISOString();
      const updatedAdmin: UserProfile = {
        ...adminObj,
        lastLogin: nowIso,
        lastActiveAt: nowIso,
        lastActivityPage: "Admin Control Room",
        lastActivityDesc: "Masuk ke Admin Control Room",
        isOnline: true,
      };
      setUser(updatedAdmin);
      setRole("admin");
      saveStorage("coffeeverse_user", updatedAdmin);
      saveStorage("coffeeverse_role", "admin");
      setCurrentView("admin-dashboard");
      return { success: true, message: "Berhasil masuk ke Admin Enterprise Control Room!" };
    }

    // Customer Login (supports updated email or username + preserves all edits)
    const foundUser = allUsers.find(
      (u) =>
        u.email.toLowerCase() === cleanEmail ||
        (u.username && u.username.toLowerCase() === cleanEmail)
    );
    if (foundUser) {
      if (foundUser.status === "Suspended") {
        return { success: false, message: "Akun Anda sedang DITANGGUHKAN oleh Admin. Silakan hubungi dukungan pelanggan." };
      }
      if (foundUser.status === "Banned") {
        return { success: false, message: "Akun Anda telah DIBAN PERMANEN oleh Administrator CoffeeVerse." };
      }
      if (foundUser.password && pass && pass !== foundUser.password) {
        return { success: false, message: "Kata sandi yang Anda masukkan salah." };
      }

      const nowIso = new Date().toISOString();
      const updatedUser: UserProfile = {
        ...foundUser,
        tier: computeMemberTier(foundUser.rewardPoints || 0),
        lastLogin: nowIso,
        lastActiveAt: nowIso,
        lastActivityPage: "Dashboard Pelanggan",
        lastActivityDesc: `Login berhasil sebagai ${foundUser.name}`,
        isOnline: true,
      };

      const nextAllUsers = allUsers.map((u) => (u.id === foundUser.id ? updatedUser : u));
      setAllUsers(nextAllUsers);
      setUser(updatedUser);
      setRole("customer");
      saveStorage("coffeeverse_allUsers", nextAllUsers);
      saveStorage("coffeeverse_user", updatedUser);
      saveStorage("coffeeverse_role", "customer");

      logUserActivity(foundUser.id, "USER_LOGIN", `Login berhasil sebagai ${foundUser.name}`);
      setCurrentView("user-dashboard");
      return { success: true, message: `Selamat datang kembali, ${foundUser.name}!` };
    }

    return { success: false, message: "Email atau kata sandi tidak ditemukan." };
  };

  const loginWithGoogle = async (targetRole?: Role): Promise<{ success: boolean; message: string }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const syncedProfile = await syncFirebaseUserProfile(fbUser);

      if (targetRole === "admin" && syncedProfile.role !== "admin" && fbUser.email !== BOOTSTRAP_ADMIN_EMAIL) {
        await signOut(auth);
        return {
          success: false,
          message: "Akun Google ini belum memiliki otorisasi Admin pada Firestore.",
        };
      }

      const activeRole: Role = targetRole === "admin" ? "admin" : syncedProfile.role;
      const profileWithRole: UserProfile = { ...syncedProfile, role: activeRole };
      setUser(profileWithRole);
      setRole(activeRole);
      setFirebaseUser(fbUser);
      saveStorage("coffeeverse_user", profileWithRole);
      saveStorage("coffeeverse_role", activeRole);
      setCurrentView(activeRole === "admin" ? "admin-dashboard" : "user-dashboard");
      return {
        success: true,
        message: `Selamat datang, ${profileWithRole.name}!`,
      };
    } catch (err: unknown) {
      const msg = (err as { code?: string; message?: string })?.code === "auth/popup-closed-by-user"
        ? "Login Google dibatalkan."
        : "Gagal masuk menggunakan Google. Pastikan popup diizinkan.";
      return { success: false, message: msg };
    }
  };

  const seedFirestoreData = async (): Promise<{ success: boolean; count: number; message: string }> => {
    try {
      const count = await seedInitialCatalogToFirestore({
        products,
        faqs: cmsFaqs,
        stores: cmsStores,
        stories: cmsStories,
        blogs: cmsBlogs,
        coupons,
      });
      return {
        success: true,
        count,
        message: `${count} dokumen katalog & CMS berhasil disinkronkan ke Firebase Firestore.`,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Gagal menyinkronkan data ke Firestore.";
      return { success: false, count: 0, message };
    }
  };

  const logout = () => {
    const activeUser = user;
    const fbUser = firebaseUser;
    const nowIso = new Date().toISOString();

    if (activeUser) {
      setAllUsers((prev) => {
        const next = prev.map((u) =>
          u.id === activeUser.id
            ? {
                ...u,
                isOnline: false,
                lastActiveAt: nowIso,
                lastActivityDesc: "Logout dari aplikasi",
              }
            : u
        );
        saveStorage("coffeeverse_allUsers", next);
        return next;
      });
      logUserActivity(activeUser.id, "USER_LOGOUT", "Logout dari aplikasi");
      if (fbUser && fbUser.emailVerified && fbUser.uid === activeUser.id) {
        updateUserPresenceInFirestore(activeUser.id, {
          isOnline: false,
          lastActiveAt: nowIso,
          lastActivityPage: "Beranda Utama",
          lastActivityDesc: "Logout dari aplikasi",
        });
      }
    }

    // Update sitePresence while current auth context is still valid before signOut
    upsertSitePresenceInFirestore({
      sessionId: sessionIdRef.current,
      userId: activeUser?.id,
      displayName: activeUser?.name || "Pengunjung Website",
      userType: "guest",
      currentPage: "Beranda Utama",
      lastAction: "Keluar dari akun",
      deviceLabel: getDeviceLabel(),
      isOnline: false,
    }).finally(() => {
      signOut(auth).catch(() => {});
    });

    setFirebaseUser(null);
    setUser(null);
    setRole("customer");
    setAppliedCoupon(null);
    saveStorage("coffeeverse_user", null);
    saveStorage("coffeeverse_role", "customer");
    setCurrentView("home");
  };

  // Section 1: Completely isolated fresh user account on registration
  const register = (name: string, email: string, phone: string, password?: string) => {
    const newUserId = `usr-${Date.now()}`;
    const cleanEmail = email.trim().toLowerCase();
    const username = cleanEmail.split("@")[0] + Math.floor(10 + Math.random() * 90);
    const nowIso = new Date().toISOString();

    const newUser: UserProfile = {
      id: newUserId,
      name,
      username,
      email: cleanEmail,
      phone,
      password: password || "coffee12345",
      role: "customer",
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
      coverImage: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
      rewardPoints: 0, // Fresh account stats = 0
      tier: "Silver", // Default beginner level
      referralCode: `CV-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      twoFactorEnabled: false,
      emailVerified: true,
      addresses: [], // Fresh account addresses = []
      createdAt: nowIso,
      lastLogin: nowIso,
      lastActiveAt: nowIso,
      lastActivityPage: "Dashboard Pelanggan",
      lastActivityDesc: "Mendaftar akun baru",
      isOnline: true,
      recentlyViewedIds: [],
    };

    // Store in allUsers list (Real-time update for Admin panel)
    const updatedUsers = [newUser, ...allUsers];
    setAllUsers(updatedUsers);

    // Initialize clean cart & wishlist maps for this new user ID
    setUserCarts((prev) => ({ ...prev, [newUserId]: [] }));
    setUserWishlists((prev) => ({ ...prev, [newUserId]: [] }));

    logUserActivity(newUserId, "USER_REGISTERED", `Registrasi akun baru berhasil: ${name} (${cleanEmail})`);

    // Set active user
    setUser(newUser);
    setRole("customer");
    saveStorage("coffeeverse_user", newUser);
    saveStorage("coffeeverse_role", "customer");

    // Dispatch storage event so open Admin dashboard updates instantly!
    window.dispatchEvent(new Event("storage"));
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    if (!user) return;
    const mergedPoints =
      typeof updated.rewardPoints === "number" ? Math.max(0, updated.rewardPoints) : user.rewardPoints;
    const newProfile: UserProfile = {
      ...user,
      ...updated,
      rewardPoints: mergedPoints,
      tier: updated.tier || computeMemberTier(mergedPoints),
    };
    const nextAllUsers = allUsers.some((u) => u.id === user.id)
      ? allUsers.map((u) => (u.id === user.id ? newProfile : u))
      : [newProfile, ...allUsers];

    setUser(newProfile);
    setAllUsers(nextAllUsers);
    saveStorage("coffeeverse_user", newProfile);
    saveStorage("coffeeverse_allUsers", nextAllUsers);
    if (firebaseUser && firebaseUser.uid === user.id) {
      saveUserProfileToFirestore(user.id, newProfile);
    }
    logUserActivity(user.id, "UPDATE_PROFILE", "Memperbarui informasi profil pengguna");
    window.dispatchEvent(new Event("storage"));
  };

  const addAddress = (addr: Omit<Address, "id">) => {
    if (!user) return;
    const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
    const baseAddresses = user.addresses || [];
    const updatedAddresses = addr.isPrimary
      ? baseAddresses.map((a) => ({ ...a, isPrimary: false })).concat(newAddr)
      : [...baseAddresses, newAddr];

    const updatedUser: UserProfile = { ...user, addresses: updatedAddresses };
    const nextAllUsers = allUsers.some((u) => u.id === user.id)
      ? allUsers.map((u) => (u.id === user.id ? updatedUser : u))
      : [updatedUser, ...allUsers];

    setUser(updatedUser);
    setAllUsers(nextAllUsers);
    saveStorage("coffeeverse_user", updatedUser);
    saveStorage("coffeeverse_allUsers", nextAllUsers);
    if (firebaseUser && firebaseUser.uid === user.id) {
      saveUserProfileToFirestore(user.id, updatedUser);
    }
    logUserActivity(user.id, "ADD_ADDRESS", `Menambahkan alamat baru: ${addr.label}`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteAddress = (id: string) => {
    if (!user) return;
    const updatedAddresses = (user.addresses || []).filter((a) => a.id !== id);
    const updatedUser: UserProfile = { ...user, addresses: updatedAddresses };
    const nextAllUsers = allUsers.some((u) => u.id === user.id)
      ? allUsers.map((u) => (u.id === user.id ? updatedUser : u))
      : [updatedUser, ...allUsers];

    setUser(updatedUser);
    setAllUsers(nextAllUsers);
    saveStorage("coffeeverse_user", updatedUser);
    saveStorage("coffeeverse_allUsers", nextAllUsers);
    if (firebaseUser && firebaseUser.uid === user.id) {
      saveUserProfileToFirestore(user.id, updatedUser);
    }
    logUserActivity(user.id, "DELETE_ADDRESS", "Menghapus alamat pengiriman");
    window.dispatchEvent(new Event("storage"));
  };

  // Admin User Management Operations
  const updateUserByAdmin = (userId: string, updated: Partial<UserProfile>) => {
    let targetUpdated: UserProfile | null = null;
    const nextAllUsers = allUsers.map((u) => {
      if (u.id === userId) {
        const mergedPoints =
          typeof updated.rewardPoints === "number" ? Math.max(0, updated.rewardPoints) : u.rewardPoints;
        const merged: UserProfile = {
          ...u,
          ...updated,
          rewardPoints: mergedPoints,
          tier: updated.tier || computeMemberTier(mergedPoints),
        };
        targetUpdated = merged;
        if (user?.id === userId) {
          setUser(merged);
          saveStorage("coffeeverse_user", merged);
        }
        return merged;
      }
      return u;
    });
    setAllUsers(nextAllUsers);
    saveStorage("coffeeverse_allUsers", nextAllUsers);
    if (targetUpdated && firebaseUser && role === "admin") {
      adminUpdateUserInFirestore(userId, targetUpdated);
    }
    logUserActivity(userId, "ADMIN_UPDATE_USER", `Admin memperbarui profil user ID: ${userId}`);
    window.dispatchEvent(new Event("storage"));
  };

  const setUserStatusByAdmin = (userId: string, status: UserStatus) => {
    updateUserByAdmin(userId, { status });
    logUserActivity(userId, "ADMIN_CHANGE_STATUS", `Admin mengubah status akun menjadi ${status}`);
  };

  const deleteUserByAdmin = async (
    userId: string
  ): Promise<{ success: boolean; message: string }> => {
    const target = allUsers.find((u) => u.id === userId);
    if (!target) {
      return { success: false, message: "Akun pengguna tidak ditemukan." };
    }
    if (user?.id === userId || (firebaseUser && firebaseUser.uid === userId)) {
      return { success: false, message: "Tidak dapat menghapus akun admin yang sedang login." };
    }
    if (target.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
      return { success: false, message: "Akun bootstrap admin utama dilindungi dan tidak dapat dihapus." };
    }

    const prevUsers = allUsers;
    const prevCarts = userCarts;
    const prevWishlists = userWishlists;
    const prevPresences = livePresences;
    const prevDeletedIds = deletedUserIds;

    // Optimistic removal of user & isolated data
    const nextUsers = allUsers.filter((u) => u.id !== userId);
    const nextCarts = { ...userCarts };
    delete nextCarts[userId];
    const nextWishlists = { ...userWishlists };
    delete nextWishlists[userId];
    const nextPresences = livePresences.filter((p) => p.userId !== userId);
    const nextDeletedIds = Array.from(new Set([...deletedUserIds, userId]));

    setAllUsers(nextUsers);
    saveStorage("coffeeverse_allUsers", nextUsers);
    setUserCarts(nextCarts);
    saveStorage("coffeeverse_userCarts", nextCarts);
    setUserWishlists(nextWishlists);
    saveStorage("coffeeverse_userWishlists", nextWishlists);
    setLivePresences(nextPresences);
    saveStorage("coffeeverse_livePresences", nextPresences);
    setDeletedUserIds(nextDeletedIds);
    saveStorage("coffeeverse_deletedUserIds", nextDeletedIds);

    let dbNote = "dari penyimpanan lokal";
    if (firebaseUser && role === "admin") {
      const dbResult = await deleteUserCascadeFromFirestore(userId, {
        name: target.name,
        email: target.email,
      });

      if (!dbResult.success) {
        // Roll back optimistic state on Firestore failure
        setAllUsers(prevUsers);
        saveStorage("coffeeverse_allUsers", prevUsers);
        setUserCarts(prevCarts);
        saveStorage("coffeeverse_userCarts", prevCarts);
        setUserWishlists(prevWishlists);
        saveStorage("coffeeverse_userWishlists", prevWishlists);
        setLivePresences(prevPresences);
        saveStorage("coffeeverse_livePresences", prevPresences);
        setDeletedUserIds(prevDeletedIds);
        saveStorage("coffeeverse_deletedUserIds", prevDeletedIds);
        const errMsg = dbResult.error || "Gagal menghapus user dari database Firestore.";
        addNotification({ title: "Gagal Menghapus Akun", message: errMsg, type: "error" });
        return { success: false, message: errMsg };
      }

      firestoreUserIdsRef.current.delete(userId);
      dbNote = dbResult.deletedFromDb
        ? `permanen dari database (${dbResult.deletedDocs} dokumen dibersihkan)`
        : "dari daftar pengguna lokal (akun demo tidak tersimpan di Firestore)";
    }

    const auditEntry: CmsAuditLog = {
      id: `cms-del-usr-${Date.now()}`,
      timestamp: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
      adminEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
      action: "DELETE_USER",
      details: `Menghapus permanen user "${target.name}" (${target.email}) [${userId}]`,
    };
    setCmsAuditLogs((prev) => [auditEntry, ...prev]);
    logUserActivity(userId, "ADMIN_DELETE_USER", `Admin menghapus user "${target.name}" (${userId})`);
    const msg = `Akun "${target.name}" berhasil dihapus ${dbNote}.`;
    addNotification({ title: "Akun Dihapus", message: msg, type: "success" });
    return { success: true, message: msg };
  };

  const resetUserPasswordByAdmin = (userId: string): string => {
    const tempPass = `CVPass#${Math.floor(1000 + Math.random() * 9000)}`;
    const next = allUsers.map((u) => (u.id === userId ? { ...u, password: tempPass } : u));
    setAllUsers(next);
    saveStorage("coffeeverse_allUsers", next);
    logUserActivity(userId, "ADMIN_RESET_PASSWORD", `Admin mereset kata sandi temp: ${tempPass}`);
    window.dispatchEvent(new Event("storage"));
    return tempPass;
  };

  const setUserPointsByAdmin = (userId: string, points: number) => {
    const target = allUsers.find((u) => u.id === userId);
    const cleanPoints = Math.max(0, Math.round(points));
    const delta = target ? cleanPoints - (target.rewardPoints || 0) : cleanPoints;
    const logEntry: RewardPointLog = {
      id: `pts-${Date.now()}`,
      type: "adjust",
      points: delta,
      description: `Penyesuaian Reward Points oleh Admin (${cleanPoints} Pts)`,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [logEntry, ...(target?.pointsHistory || [])].slice(0, 50);
    updateUserByAdmin(userId, {
      rewardPoints: cleanPoints,
      tier: computeMemberTier(cleanPoints),
      pointsHistory: nextHistory,
    });
    logUserActivity(userId, "ADMIN_SET_POINTS", `Admin mengubah reward points menjadi ${cleanPoints}`);
  };

  // Products CRUD
  const addProduct = (p: Product) => {
    setProducts((prev) => [p, ...prev]);
    if (firebaseUser && role === "admin") {
      saveProductToFirestore(p);
    }
  };
  const updateProduct = (id: string, updated: Partial<Product>) => {
    let updatedItem: Product | null = null;
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...updated };
          return updatedItem;
        }
        return item;
      })
    );
    if (updatedItem && firebaseUser && role === "admin") {
      saveProductToFirestore(updatedItem);
    }
  };
  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    if (firebaseUser && role === "admin") {
      deleteFirestoreDoc("products", id);
    }
  };

  // Isolated Cart Management
  const addToCart = (product: Product, quantity: number, customization: ProductCustomization = {}) => {
    const unitPrice = (product.discountPrice || product.price) + (customization.milkType?.includes("+Rp") ? 8000 : 0);
    const userCart = userCarts[activeUserId] || [];

    const existingIndex = userCart.findIndex(
      (ci) => ci.productId === product.id && JSON.stringify(ci.customization) === JSON.stringify(customization)
    );

    let updatedCart: CartItem[];
    if (existingIndex > -1) {
      updatedCart = [...userCart];
      updatedCart[existingIndex].quantity += quantity;
    } else {
      const newItem: CartItem = {
        id: `cart-${Date.now()}`,
        productId: product.id,
        product,
        quantity,
        customization,
        selectedPrice: unitPrice,
      };
      updatedCart = [...userCart, newItem];
    }

    setUserCarts((prev) => ({ ...prev, [activeUserId]: updatedCart }));
    if (user) logUserActivity(user.id, "ADD_TO_CART", `Menambahkan "${product.name}" ke keranjang`);
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    const userCart = userCarts[activeUserId] || [];
    const updatedCart = userCart
      .map((ci) => {
        if (ci.id === cartItemId) {
          const newQty = ci.quantity + delta;
          return newQty > 0 ? { ...ci, quantity: newQty } : null;
        }
        return ci;
      })
      .filter(Boolean) as CartItem[];

    setUserCarts((prev) => ({ ...prev, [activeUserId]: updatedCart }));
  };

  const removeFromCart = (cartItemId: string) => {
    const userCart = userCarts[activeUserId] || [];
    const updatedCart = userCart.filter((ci) => ci.id !== cartItemId);
    setUserCarts((prev) => ({ ...prev, [activeUserId]: updatedCart }));
  };

  const clearCart = () => {
    setUserCarts((prev) => ({ ...prev, [activeUserId]: [] }));
  };

  const applyCoupon = (code: string) => {
    const found = coupons.find((c) => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
    if (!found) {
      return { success: false, message: "Kode voucher tidak valid atau sudah kadaluarsa." };
    }
    setAppliedCoupon(found);
    return { success: true, message: `Voucher ${found.code} berhasil dipasang!` };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  // Isolated Wishlist
  const toggleWishlist = (productId: string) => {
    const targetProd = products.find((p) => p.id === productId);
    const userWishlist = userWishlists[activeUserId] || [];
    const exists = userWishlist.includes(productId);
    const updatedWishlist = exists
      ? userWishlist.filter((id) => id !== productId)
      : [...userWishlist, productId];

    setUserWishlists((prev) => ({ ...prev, [activeUserId]: updatedWishlist }));

    if (user) {
      logUserActivity(
        user.id,
        exists ? "REMOVE_WISHLIST" : "ADD_WISHLIST",
        exists ? `Menghapus "${targetProd?.name}" dari wishlist` : `Menambahkan "${targetProd?.name}" ke wishlist`
      );
    }

    if (targetProd) {
      const title = exists ? "Dihapus dari Wishlist" : "Disimpan ke Wishlist";
      const message = exists
        ? `Produk "${targetProd.name}" telah dihapus dari favorit Anda.`
        : `Produk "${targetProd.name}" berhasil ditambahkan ke favorit Anda.`;

      const newNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        title,
        message,
        createdAt: "Baru Saja",
        isRead: false,
        type: "system",
      };
      setNotifications((nPrev) => [newNotif, ...nPrev]);
    }

    window.dispatchEvent(new Event("storage"));
  };

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  // Checkout & Orders (includes Reward Points redemption & auto tier calculation)
  const placeOrder = (
    shippingAddress: Address,
    paymentMethod: Order["paymentMethod"],
    courier: string,
    notes?: string,
    pointsToRedeem = 0
  ): Order => {
    const subtotal = cart.reduce((acc, ci) => acc + ci.selectedPrice * ci.quantity, 0);
    let discountAmount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.type === "percentage") {
        discountAmount = (subtotal * appliedCoupon.value) / 100;
        if (appliedCoupon.maxDiscount && discountAmount > appliedCoupon.maxDiscount) {
          discountAmount = appliedCoupon.maxDiscount;
        }
      } else if (appliedCoupon.type === "fixed") {
        discountAmount = appliedCoupon.value;
      }
    }

    const shippingFee = appliedCoupon?.type === "free_shipping" ? 0 : 15000;
    const taxAmount = Math.round(subtotal * 0.11); // 11% PPN
    const prePointsTotal = Math.max(0, subtotal + shippingFee + taxAmount - discountAmount);

    // Reward Points conversion: 1 Pt = Rp 100
    const availablePts = user ? Math.max(0, user.rewardPoints || 0) : 0;
    const maxUsablePts = Math.min(availablePts, Math.floor(prePointsTotal / 100));
    const actualPointsUsed = Math.max(0, Math.min(Math.floor(pointsToRedeem || 0), maxUsablePts));
    const pointsDiscountAmount = actualPointsUsed * 100;

    const grandTotal = Math.max(0, prePointsTotal - pointsDiscountAmount);
    const pointsEarned = Math.floor(grandTotal / 1000);
    const orderNumber = `CV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      createdAt: new Date().toISOString(),
      userId: user?.id || "guest",
      customerName: user?.name || "Customer",
      customerEmail: user?.email || "customer@coffeeverse.com",
      customerPhone: user?.phone || "+62 812-0000-0000",
      shippingAddress,
      items: [...cart],
      subtotal,
      shippingFee,
      taxAmount,
      discountAmount,
      pointsUsed: actualPointsUsed,
      pointsDiscountAmount,
      grandTotal,
      paymentMethod,
      paymentStatus: paymentMethod === "COD" ? "Pending" : "Paid",
      orderStatus: "Processing",
      courier,
      trackingNumber: `CVX-${Math.floor(100000000 + Math.random() * 900000000)}`,
      notes,
      pointsEarned,
      timeline: [
        { status: "Pending", time: "Baru Saja", description: "Pesanan berhasil dibuat", completed: true },
        { status: "Processing", time: "Baru Saja", description: "Pembayaran terverifikasi oleh sistem", completed: true },
        { status: "Packed", time: "Menunggu Barista", description: "Sedang dikemas di roastery", completed: false },
        { status: "Shipped", time: "Menunggu Kurir", description: "Pesanan diserahkan ke kurir", completed: false },
        { status: "Delivered", time: "-", description: "Kurir mengantar ke lokasi tujuan", completed: false },
        { status: "Completed", time: "-", description: "Pesanan selesai", completed: false },
      ],
    };

    const nextOrders = [newOrder, ...allOrders];
    setAllOrders(nextOrders);
    saveStorage("coffeeverse_orders", nextOrders);
    clearCart();
    setAppliedCoupon(null);

    if (firebaseUser) {
      saveOrderToFirestore(newOrder);
    }

    // Update reward points, tier, and points history persistently
    if (user) {
      const nowIso = new Date().toISOString();
      const newLogs: RewardPointLog[] = [];
      if (actualPointsUsed > 0) {
        newLogs.push({
          id: `pts-use-${Date.now()}`,
          type: "redeem",
          points: -actualPointsUsed,
          description: `Penukaran poin untuk diskon pesanan #${orderNumber} (-${formatPrice(pointsDiscountAmount)})`,
          createdAt: nowIso,
        });
      }
      if (pointsEarned > 0) {
        newLogs.push({
          id: `pts-earn-${Date.now() + 1}`,
          type: "earn",
          points: pointsEarned,
          description: `Cashback poin dari pesanan #${orderNumber}`,
          createdAt: nowIso,
        });
      }

      const updatedPts = Math.max(0, (user.rewardPoints || 0) - actualPointsUsed + pointsEarned);
      const updatedTier = computeMemberTier(updatedPts);
      const updatedProfile: UserProfile = {
        ...user,
        rewardPoints: updatedPts,
        tier: updatedTier,
        pointsHistory: [...newLogs, ...(user.pointsHistory || [])].slice(0, 50),
      };

      const nextAllUsers = allUsers.some((u) => u.id === user.id)
        ? allUsers.map((u) => (u.id === user.id ? updatedProfile : u))
        : [updatedProfile, ...allUsers];

      setUser(updatedProfile);
      setAllUsers(nextAllUsers);
      saveStorage("coffeeverse_user", updatedProfile);
      saveStorage("coffeeverse_allUsers", nextAllUsers);
      if (firebaseUser && firebaseUser.uid === user.id) {
        saveUserProfileToFirestore(user.id, updatedProfile);
      }
      logUserActivity(
        user.id,
        "PLACE_ORDER",
        `Membuat pesanan #${orderNumber} total ${formatPrice(grandTotal)} (+${pointsEarned} Pts)`
      );
    }

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: "Pesanan Baru Berhasil Dibuat! ☕",
      message: `Pesanan ${newOrder.orderNumber} sebesar ${formatPrice(grandTotal)} sedang diproses oleh tim barista CoffeeVerse.`,
      type: "order",
      createdAt: "Baru Saja",
      isRead: false,
      linkUrl: "order-tracking",
    };
    setNotifications((prev) => [newNotif, ...prev]);

    setSelectedOrderId(newOrder.id);
    window.dispatchEvent(new Event("storage"));
    return newOrder;
  };

  const redeemRewardPointsForCoupon = (
    pointsCost: number,
    title: string,
    couponTemplate: { type: Coupon["type"]; value: number; minPurchase?: number; maxDiscount?: number }
  ): { success: boolean; coupon?: Coupon; message: string } => {
    if (!user) {
      return { success: false, message: "Silakan masuk terlebih dahulu untuk menukar poin." };
    }
    const currentPts = user.rewardPoints || 0;
    if (pointsCost <= 0 || currentPts < pointsCost) {
      return {
        success: false,
        message: `Poin Anda belum mencukupi (tersedia ${currentPts} Pts, dibutuhkan ${pointsCost} Pts).`,
      };
    }

    const code = `CVPTS-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const newCoupon: Coupon = {
      id: `cpn-${Date.now()}`,
      code,
      description: `${title} (Ditukar dengan ${pointsCost} Reward Points)`,
      type: couponTemplate.type,
      value: couponTemplate.value,
      minPurchase: couponTemplate.minPurchase ?? 0,
      maxDiscount: couponTemplate.maxDiscount,
      expirationDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      usageCount: 0,
      usageLimit: 1,
      isActive: true,
    };

    setCoupons((prev) => [newCoupon, ...prev]);
    setAppliedCoupon(newCoupon);

    const remainingPts = currentPts - pointsCost;
    const logEntry: RewardPointLog = {
      id: `pts-rdm-${Date.now()}`,
      type: "redeem",
      points: -pointsCost,
      description: `Tukar poin menjadi voucher "${title}" (${code})`,
      createdAt: new Date().toISOString(),
    };
    const updatedProfile: UserProfile = {
      ...user,
      rewardPoints: remainingPts,
      tier: computeMemberTier(remainingPts),
      pointsHistory: [logEntry, ...(user.pointsHistory || [])].slice(0, 50),
    };

    const nextAllUsers = allUsers.some((u) => u.id === user.id)
      ? allUsers.map((u) => (u.id === user.id ? updatedProfile : u))
      : [updatedProfile, ...allUsers];

    setUser(updatedProfile);
    setAllUsers(nextAllUsers);
    saveStorage("coffeeverse_user", updatedProfile);
    saveStorage("coffeeverse_allUsers", nextAllUsers);
    if (firebaseUser && firebaseUser.uid === user.id) {
      saveUserProfileToFirestore(user.id, updatedProfile);
    }

    logUserActivity(user.id, "REDEEM_POINTS", `Menukar ${pointsCost} poin untuk kode ${code}`);
    window.dispatchEvent(new Event("storage"));
    return {
      success: true,
      coupon: newCoupon,
      message: `Berhasil menukar ${pointsCost} Pts! Kode voucher ${code} langsung dipasang ke keranjang Anda.`,
    };
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    let updatedOrder: Order | null = null;
    setAllOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updatedTimeline = o.timeline.map((t) => {
            if (t.status === newStatus) return { ...t, completed: true, time: "Baru Saja" };
            return t;
          });
          updatedOrder = {
            ...o,
            orderStatus: newStatus,
            paymentStatus: newStatus === "Completed" ? "Paid" : o.paymentStatus,
            timeline: updatedTimeline,
          };
          return updatedOrder;
        }
        return o;
      })
    );
    if (updatedOrder && firebaseUser) {
      updateOrderStatusInFirestore(updatedOrder);
    }
    window.dispatchEvent(new Event("storage"));
  };

  // Reviews
  const addReview = (
    productId: string,
    rating: number,
    comment: string,
    photos: string[] = [],
    options?: { reviewerName?: string; productName?: string }
  ) => {
    const authorName = options?.reviewerName?.trim() || user?.name || "Pengunjung CoffeeVerse";
    const resolvedProductName =
      options?.productName?.trim() ||
      products.find((p) => p.id === productId)?.name ||
      (productId === "store-overall" ? "Layanan & Outlet CoffeeVerse" : "Menu CoffeeVerse");

    const newRev: Review = {
      id: `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      productId,
      productName: resolvedProductName,
      userId: firebaseUser?.uid || user?.id || "guest",
      userName: authorName,
      userAvatar:
        user?.avatar ||
        `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(authorName)}`,
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
      photos,
      helpfulVotes: 0,
    };

    setReviews((prev) => [newRev, ...prev]);
    createReviewInFirestore(newRev);
    addNotification({
      title: "Rating Terkirim",
      message: `Terima kasih ${authorName}, ulasan Anda untuk ${resolvedProductName} telah dipublikasikan.`,
      type: "success",
    });
    if (user) {
      logUserActivity(user.id, "ADD_REVIEW", `Memberikan rating ${newRev.rating}★ pada ${resolvedProductName}`);
    }
    window.dispatchEvent(new Event("storage"));
  };

  const adminReplyReview = (reviewId: string, replyText: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    const authorName = user?.name || "Barista Admin CoffeeVerse";
    const repliedAt = new Date().toISOString();

    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              adminReply: {
                repliedAt,
                comment: trimmed,
                authorName,
              },
            }
          : r
      )
    );
    if (firebaseUser && role === "admin") {
      replyToReviewInFirestore(reviewId, trimmed, authorName);
    }
    window.dispatchEvent(new Event("storage"));
  };

  const voteHelpful = (reviewId: string) => {
    let currentVotes = 0;
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          currentVotes = r.helpfulVotes || 0;
          return { ...r, helpfulVotes: currentVotes + 1 };
        }
        return r;
      })
    );
    incrementReviewHelpfulInFirestore(reviewId, currentVotes);
  };

  const deleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    if (firebaseUser && role === "admin") {
      deleteReviewInFirestore(reviewId);
    }
    window.dispatchEvent(new Event("storage"));
  };

  const addCoupon = (c: Coupon) => {
    setCoupons((prev) => [c, ...prev]);
    if (firebaseUser && role === "admin") saveCouponToFirestore(c);
  };
  const updateCoupon = (id: string, updated: Partial<Coupon>) => {
    let target: Coupon | null = null;
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          target = { ...c, ...updated };
          return target;
        }
        return c;
      })
    );
    if (target && firebaseUser && role === "admin") saveCouponToFirestore(target);
  };
  const deleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    if (firebaseUser && role === "admin") deleteFirestoreDoc("coupons", id);
  };
  const toggleCouponStatus = (id: string) => {
    let target: Coupon | null = null;
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          target = { ...c, isActive: !c.isActive };
          return target;
        }
        return c;
      })
    );
    if (target && firebaseUser && role === "admin") saveCouponToFirestore(target);
  };

  // Notifications
  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  const clearNotification = useCallback(() => {
    setToastNotification(null);
  }, []);

  const addNotification = (notif: { id?: string; title?: string; message: string; type?: string; linkUrl?: string }) => {
    const newNotif: AppNotification = {
      id: notif.id || `notif-${Date.now()}`,
      title: notif.title || (notif.type === "error" ? "Peringatan Sistem" : notif.type === "success" ? "Notifikasi Berhasil" : "Informasi CoffeeVerse"),
      message: notif.message,
      createdAt: "Baru Saja",
      isRead: false,
      type: (notif.type === "order" || notif.type === "promo" || notif.type === "reward" ? notif.type : "system") as AppNotification["type"],
      linkUrl: notif.linkUrl,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    setToastNotification({
      id: newNotif.id,
      title: newNotif.title,
      message: notif.message,
      type: notif.type || "info",
    });
    window.setTimeout(() => {
      setToastNotification((curr) => (curr?.id === newNotif.id ? null : curr));
    }, 4500);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  // Newsletter Subscribers Handler
  const subscribeNewsletter = (email: string): boolean => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) return false;

    const existing = newsletterSubscribers.find(
      (s) => s.email.toLowerCase() === trimmed.toLowerCase()
    );

    if (!existing) {
      const newSub: NewsletterSubscriber = {
        id: `sub-${Date.now()}`,
        email: trimmed,
        subscribedAt: new Date().toLocaleString("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        source: "Website Footer",
      };
      setNewsletterSubscribers((prev) => [newSub, ...prev]);

      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: "📧 Langganan Newsletter Baru",
        message: `Email "${trimmed}" telah mendaftar ke Newsletter CoffeeVerse!`,
        createdAt: "Baru Saja",
        isRead: false,
        type: "promo",
      };
      setNotifications((prev) => [notif, ...prev]);
      saveNewsletterToFirestore(trimmed, "footer").catch(() => {});
    }

    return true;
  };

  const removeNewsletterSubscriber = (id: string) => {
    setNewsletterSubscribers((prev) => prev.filter((s) => s.id !== id));
  };

  // CMS FAQ Management
  const addFaqItem = (faq: Omit<FaqItem, "id" | "createdAt" | "updatedAt">) => {
    const newItem: FaqItem = {
      ...faq,
      id: `faq-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCmsFaqs((prev) => [...prev, newItem]);
    if (firebaseUser && role === "admin") saveFaqToFirestore(newItem);
    addCmsAuditLog("TAMBAH_FAQ", `Menambahkan FAQ baru: "${faq.question}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateFaqItem = (id: string, updated: Partial<FaqItem>) => {
    let updatedItem: FaqItem | null = null;
    setCmsFaqs((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...updated, updatedAt: new Date().toISOString() };
          return updatedItem;
        }
        return item;
      })
    );
    if (updatedItem && firebaseUser && role === "admin") saveFaqToFirestore(updatedItem);
    const existing = cmsFaqs.find((f) => f.id === id);
    addCmsAuditLog("EDIT_FAQ", `Mengubah FAQ: "${updated.question || existing?.question || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteFaqItem = (id: string) => {
    const existing = cmsFaqs.find((f) => f.id === id);
    setCmsFaqs((prev) => prev.filter((item) => item.id !== id));
    if (firebaseUser && role === "admin") deleteFirestoreDoc("faqs", id);
    addCmsAuditLog("HAPUS_FAQ", `Menghapus FAQ: "${existing?.question || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const reorderFaqs = (reordered: FaqItem[]) => {
    setCmsFaqs(reordered);
    if (firebaseUser && role === "admin") {
      reordered.forEach((f) => saveFaqToFirestore(f));
    }
    addCmsAuditLog("URUTKAN_FAQ", `Mengatur ulang urutan FAQ`);
    window.dispatchEvent(new Event("storage"));
  };

  // CMS Store Location Management
  const addStoreLocation = (store: Omit<CmsStore, "id">) => {
    const newItem: CmsStore = {
      ...store,
      id: `st-${Date.now()}`,
    };
    setCmsStores((prev) => [...prev, newItem]);
    if (firebaseUser && role === "admin") saveStoreToFirestore(newItem);
    addCmsAuditLog("TAMBAH_LOKASI", `Menambahkan Store & Roastery baru: "${store.name}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateStoreLocation = (id: string, updated: Partial<CmsStore>) => {
    let updatedItem: CmsStore | null = null;
    setCmsStores((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...updated };
          return updatedItem;
        }
        return item;
      })
    );
    if (updatedItem && firebaseUser && role === "admin") saveStoreToFirestore(updatedItem);
    const existing = cmsStores.find((s) => s.id === id);
    addCmsAuditLog("EDIT_LOKASI", `Mengubah Store & Roastery: "${updated.name || existing?.name || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteStoreLocation = (id: string) => {
    const existing = cmsStores.find((s) => s.id === id);
    setCmsStores((prev) => prev.filter((item) => item.id !== id));
    if (firebaseUser && role === "admin") deleteFirestoreDoc("stores", id);
    addCmsAuditLog("HAPUS_LOKASI", `Menghapus Store & Roastery: "${existing?.name || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  // CMS Our Story (Timeline) Management
  const addStoryEvent = (story: Omit<OurStoryEvent, "id">) => {
    const newItem: OurStoryEvent = {
      ...story,
      id: `st-story-${Date.now()}`,
    };
    setCmsStories((prev) => [...prev, newItem]);
    if (firebaseUser && role === "admin") saveStoryToFirestore(newItem);
    addCmsAuditLog("TAMBAH_CERITA", `Menambahkan Cerita Kami baru: "${story.title}" (${story.year})`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateStoryEvent = (id: string, updated: Partial<OurStoryEvent>) => {
    let updatedItem: OurStoryEvent | null = null;
    setCmsStories((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...updated };
          return updatedItem;
        }
        return item;
      })
    );
    if (updatedItem && firebaseUser && role === "admin") saveStoryToFirestore(updatedItem);
    const existing = cmsStories.find((s) => s.id === id);
    addCmsAuditLog("EDIT_CERITA", `Mengubah Cerita Kami: "${updated.title || existing?.title || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteStoryEvent = (id: string) => {
    const existing = cmsStories.find((s) => s.id === id);
    setCmsStories((prev) => prev.filter((item) => item.id !== id));
    if (firebaseUser && role === "admin") deleteFirestoreDoc("stories", id);
    addCmsAuditLog("HAPUS_CERITA", `Menghapus Cerita Kami: "${existing?.title || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  // CMS Audit Log
  const addCmsAuditLog = (action: string, details: string) => {
    const newLog: CmsAuditLog = {
      id: `cms-log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      adminEmail: user?.email || "admin@coffeeverse.com",
      action,
      details,
    };
    setCmsAuditLogs((prev) => [newLog, ...prev]);
    window.dispatchEvent(new Event("storage"));
  };

  // CMS Blog & Brewing Guide Management
  const addBlogPost = (post: Omit<BlogPost, "id" | "likes" | "views" | "publishedAt">) => {
    const newItem: BlogPost = {
      ...post,
      id: `blog-${Date.now()}`,
      likes: 0,
      views: 0,
      publishedAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
    };
    setCmsBlogs((prev) => [...prev, newItem]);
    if (firebaseUser && role === "admin") saveBlogToFirestore(newItem);
    addCmsAuditLog("TAMBAH_BLOG", `Menambahkan artikel/panduan baru: "${post.title}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateBlogPost = (id: string, updated: Partial<BlogPost>) => {
    let updatedItem: BlogPost | null = null;
    setCmsBlogs((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...updated };
          return updatedItem;
        }
        return item;
      })
    );
    if (updatedItem && firebaseUser && role === "admin") saveBlogToFirestore(updatedItem);
    const existing = cmsBlogs.find((b) => b.id === id);
    addCmsAuditLog("EDIT_BLOG", `Mengubah artikel/panduan: "${updated.title || existing?.title || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteBlogPost = (id: string) => {
    const existing = cmsBlogs.find((b) => b.id === id);
    setCmsBlogs((prev) => prev.filter((item) => item.id !== id));
    if (firebaseUser && role === "admin") deleteFirestoreDoc("blogPosts", id);
    addCmsAuditLog("HAPUS_BLOG", `Menghapus artikel/panduan: "${existing?.title || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedProductId,
        setSelectedProductId,
        selectedOrderId,
        setSelectedOrderId,
        role,
        setRole,
        language,
        setLanguage,
        currency,
        setCurrency,
        isDarkMode,
        toggleDarkMode,
        searchQuery,
        setSearchQuery,
        selectedCategorySlug,
        setSelectedCategorySlug,
        user,
        setUser,
        allUsers,
        activityLogs,
        livePresences,
        isAuthenticated: !!user,
        authReady,
        firebaseUser,
        isSyncingFirestore,
        login,
        loginWithGoogle,
        seedFirestoreData,
        logout,
        register,
        updateProfile,
        addAddress,
        deleteAddress,
        updateUserByAdmin,
        setUserStatusByAdmin,
        deleteUserByAdmin,
        resetUserPasswordByAdmin,
        setUserPointsByAdmin,
        getUserProfileCompletion,
        logUserActivity,
        products,
        categories,
        addProduct,
        updateProduct,
        deleteProduct,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        wishlistIds,
        toggleWishlist,
        isInWishlist,
        orders,
        allOrders,
        placeOrder,
        updateOrderStatus,
        redeemRewardPointsForCoupon,
        reviews,
        addReview,
        adminReplyReview,
        voteHelpful,
        deleteReview,
        coupons,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        toggleCouponStatus,
        notifications,
        unreadNotificationCount,
        notification: toastNotification,
        clearNotification,
        addNotification,
        setNotification: addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        newsletterSubscribers,
        subscribeNewsletter,
        removeNewsletterSubscriber,
        cmsFaqs,
        addFaqItem,
        updateFaqItem,
        deleteFaqItem,
        reorderFaqs,
        cmsStores,
        addStoreLocation,
        updateStoreLocation,
        deleteStoreLocation,
        cmsStories,
        addStoryEvent,
        updateStoryEvent,
        deleteStoryEvent,
        cmsAuditLogs,
        addCmsAuditLog,
        cmsBlogs,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        selectedBlogPostId,
        setSelectedBlogPostId,
        formatPrice,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
};
