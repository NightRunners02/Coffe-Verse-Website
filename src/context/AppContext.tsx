import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from "firebase/auth";
import { auth, googleProvider, BOOTSTRAP_ADMIN_EMAIL } from "../lib/firebase";
import {
  syncFirebaseUserProfile,
  fetchPublicCatalogSnapshot,
  seedInitialCatalogToFirestore,
  saveNewsletterToFirestore,
} from "../services/firestoreService";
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
  | "ai-barista"
  | "wishlist"
  | "auth-modal";

interface AppContextType {
  // Navigation & Theme
  currentView: ViewTab;
  setCurrentView: (view: ViewTab) => void;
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
  deleteUserByAdmin: (userId: string) => void;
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
    notes?: string
  ) => Order;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;

  // Reviews
  reviews: Review[];
  addReview: (productId: string, rating: number, comment: string, photos?: string[]) => void;
  adminReplyReview: (reviewId: string, replyText: string) => void;
  voteHelpful: (reviewId: string) => void;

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
  const [currentView, setCurrentView] = useState<ViewTab>(() => loadStorage("coffeeverse_currentView", "home"));
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => loadStorage("coffeeverse_selectedProductId", "c1"));
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(() => loadStorage("coffeeverse_selectedOrderId", "ord-1001"));

  const [role, setRole] = useState<Role>(() => loadStorage("coffeeverse_role", "customer"));
  const [language, setLanguage] = useState<Language>(() => loadStorage("coffeeverse_language", "ID"));
  const [currency, setCurrency] = useState<Currency>(() => loadStorage("coffeeverse_currency", "IDR"));
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => loadStorage("coffeeverse_isDarkMode", false));

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("all");

  // Multi-user state & isolated storage
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => loadStorage("coffeeverse_allUsers", INITIAL_ALL_USERS));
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
    { id: "act-1", userId: "usr-101", action: "USER_LOGIN", description: "Login dari Perangkat Mobile Chrome", timestamp: "29 Jul 2026, 18:30 WIB" },
    { id: "act-2", userId: "usr-101", action: "PLACE_ORDER", description: "Membuat Pesanan CV-20260729-0891", timestamp: "29 Jul 2026, 14:30 WIB" },
  ]));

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
  useEffect(() => { saveStorage("coffeeverse_allUsers", allUsers); }, [allUsers]);
  useEffect(() => { saveStorage("coffeeverse_userCarts", userCarts); }, [userCarts]);
  useEffect(() => { saveStorage("coffeeverse_userWishlists", userWishlists); }, [userWishlists]);
  useEffect(() => { saveStorage("coffeeverse_activityLogs", activityLogs); }, [activityLogs]);

  useEffect(() => { saveStorage("coffeeverse_cmsFaqs", cmsFaqs); }, [cmsFaqs]);
  useEffect(() => { saveStorage("coffeeverse_cmsStores", cmsStores); }, [cmsStores]);
  useEffect(() => { saveStorage("coffeeverse_cmsStories", cmsStories); }, [cmsStories]);
  useEffect(() => { saveStorage("coffeeverse_cmsAuditLogs", cmsAuditLogs); }, [cmsAuditLogs]);
  useEffect(() => { saveStorage("coffeeverse_cmsBlogs", cmsBlogs); }, [cmsBlogs]);
  useEffect(() => { saveStorage("coffeeverse_selectedBlogPostId", selectedBlogPostId); }, [selectedBlogPostId]);

  useEffect(() => { saveStorage("coffeeverse_currentView", currentView); }, [currentView]);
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
    const handleStorageChange = (e: StorageEvent) => {
      if (!e.key || e.newValue === null) return;
      try {
        const parsed = JSON.parse(e.newValue);
        switch (e.key) {
          case "coffeeverse_allUsers": setAllUsers(parsed); break;
          case "coffeeverse_user": setUser(parsed); break;
          case "coffeeverse_userCarts": setUserCarts(parsed); break;
          case "coffeeverse_userWishlists": setUserWishlists(parsed); break;
          case "coffeeverse_activityLogs": setActivityLogs(parsed); break;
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
        console.error("Storage sync event error:", err);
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
          setAllUsers((prev) => {
            const exists = prev.some((u) => u.id === syncedProfile.id);
            return exists
              ? prev.map((u) => (u.id === syncedProfile.id ? { ...u, ...syncedProfile } : u))
              : [syncedProfile, ...prev];
          });
        } catch (err) {
          console.warn("Firebase user sync skipped:", err);
        }
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // One-shot public catalog read from Firestore (keeps local fallback if collection is empty)
  useEffect(() => {
    let active = true;
    const syncCatalog = async () => {
      setIsSyncingFirestore(true);
      try {
        const snapshot = await fetchPublicCatalogSnapshot();
        if (!active) return;

        if (snapshot.products.length > 0) {
          setProducts((prev) => {
            const merged = new Map<string, Product>();
            prev.forEach((p) => merged.set(p.id, p));
            snapshot.products.forEach((fp) => {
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
        }

        if (snapshot.faqs.length > 0) {
          setCmsFaqs(snapshot.faqs);
        }
        if (snapshot.stores.length > 0) {
          setCmsStores(snapshot.stores);
        }
        if (snapshot.stories.length > 0) {
          setCmsStories(snapshot.stories);
        }
        if (snapshot.blogs.length > 0) {
          setCmsBlogs(snapshot.blogs);
        }
        if (snapshot.coupons.length > 0) {
          setCoupons((prev) => {
            const byId = new Map<string, Coupon>(prev.map((c) => [c.id, c]));
            snapshot.coupons.forEach((c) => {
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
        }
      } catch (err) {
        console.warn("Initial Firestore catalog read failed:", err);
      } finally {
        if (active) setIsSyncingFirestore(false);
      }
    };
    syncCatalog();
    return () => {
      active = false;
    };
  }, []);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  // Helper for logging user activities
  const logUserActivity = (userId: string, action: string, description: string) => {
    const newLog: UserActivityLog = {
      id: `act-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      userId,
      action,
      description,
      timestamp: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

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

      const updatedAdmin: UserProfile = { ...adminObj, lastLogin: "Baru saja", isOnline: true };
      setUser(updatedAdmin);
      setRole("admin");
      saveStorage("coffeeverse_user", updatedAdmin);
      saveStorage("coffeeverse_role", "admin");
      setCurrentView("admin-dashboard");
      return { success: true, message: "Berhasil masuk ke Admin Enterprise Control Room!" };
    }

    // Customer Login
    const foundUser = allUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (foundUser) {
      if (foundUser.status === "Suspended") {
        return { success: false, message: "Akun Anda sedang DITANGGUHKAN oleh Admin. Silakan hubungi dukungan pelanggan." };
      }
      if (foundUser.status === "Banned") {
        return { success: false, message: "Akun Anda telah DIBAN PERMANEN oleh Administrator CoffeeVerse." };
      }

      const updatedUser: UserProfile = {
        ...foundUser,
        lastLogin: "Baru saja",
        isOnline: true,
      };

      setAllUsers((prev) => prev.map((u) => (u.id === foundUser.id ? updatedUser : u)));
      setUser(updatedUser);
      setRole("customer");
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
    if (user) {
      setAllUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isOnline: false } : u)));
      logUserActivity(user.id, "USER_LOGOUT", `Logout dari aplikasi`);
    }
    signOut(auth).catch(() => {});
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
      createdAt: new Date().toISOString(),
      lastLogin: "Baru saja",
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
    const newProfile = { ...user, ...updated };
    setUser(newProfile);
    setAllUsers((prev) => prev.map((u) => (u.id === user.id ? newProfile : u)));
    logUserActivity(user.id, "UPDATE_PROFILE", "Memperbarui informasi profil pengguna");
    window.dispatchEvent(new Event("storage"));
  };

  const addAddress = (addr: Omit<Address, "id">) => {
    if (!user) return;
    const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
    const updatedAddresses = addr.isPrimary
      ? user.addresses.map((a) => ({ ...a, isPrimary: false })).concat(newAddr)
      : [...user.addresses, newAddr];

    const updatedUser = { ...user, addresses: updatedAddresses };
    setUser(updatedUser);
    setAllUsers((prev) => prev.map((u) => (u.id === user.id ? updatedUser : u)));
    logUserActivity(user.id, "ADD_ADDRESS", `Menambahkan alamat baru: ${addr.label}`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteAddress = (id: string) => {
    if (!user) return;
    const updatedAddresses = user.addresses.filter((a) => a.id !== id);
    const updatedUser = { ...user, addresses: updatedAddresses };
    setUser(updatedUser);
    setAllUsers((prev) => prev.map((u) => (u.id === user.id ? updatedUser : u)));
    logUserActivity(user.id, "DELETE_ADDRESS", "Menghapus alamat pengiriman");
    window.dispatchEvent(new Event("storage"));
  };

  // Admin User Management Operations
  const updateUserByAdmin = (userId: string, updated: Partial<UserProfile>) => {
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const merged = { ...u, ...updated };
          if (user?.id === userId) setUser(merged);
          return merged;
        }
        return u;
      })
    );
    logUserActivity(userId, "ADMIN_UPDATE_USER", `Admin memperbarui profil user ID: ${userId}`);
    window.dispatchEvent(new Event("storage"));
  };

  const setUserStatusByAdmin = (userId: string, status: UserStatus) => {
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, status };
          if (user?.id === userId) setUser(updated);
          return updated;
        }
        return u;
      })
    );
    logUserActivity(userId, "ADMIN_CHANGE_STATUS", `Admin mengubah status akun menjadi ${status}`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteUserByAdmin = (userId: string) => {
    setAllUsers((prev) => prev.filter((u) => u.id !== userId));
    if (user?.id === userId) logout();
    logUserActivity(userId, "ADMIN_DELETE_USER", `Admin menghapus user ID: ${userId}`);
    window.dispatchEvent(new Event("storage"));
  };

  const resetUserPasswordByAdmin = (userId: string): string => {
    const tempPass = `CVPass#${Math.floor(1000 + Math.random() * 9000)}`;
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, password: tempPass } : u))
    );
    logUserActivity(userId, "ADMIN_RESET_PASSWORD", `Admin mereset kata sandi temp: ${tempPass}`);
    window.dispatchEvent(new Event("storage"));
    return tempPass;
  };

  const setUserPointsByAdmin = (userId: string, points: number) => {
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, rewardPoints: Math.max(0, points) };
          if (user?.id === userId) setUser(updated);
          return updated;
        }
        return u;
      })
    );
    logUserActivity(userId, "ADMIN_SET_POINTS", `Admin mengubah reward points menjadi ${points}`);
    window.dispatchEvent(new Event("storage"));
  };

  // Products CRUD
  const addProduct = (p: Product) => setProducts((prev) => [p, ...prev]);
  const updateProduct = (id: string, updated: Partial<Product>) => {
    setProducts((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
  };
  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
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

  // Checkout & Orders
  const placeOrder = (
    shippingAddress: Address,
    paymentMethod: Order["paymentMethod"],
    courier: string,
    notes?: string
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
    const grandTotal = Math.max(0, subtotal + shippingFee + taxAmount - discountAmount);
    const pointsEarned = Math.floor(grandTotal / 1000);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `CV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`,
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

    setAllOrders((prev) => [newOrder, ...prev]);
    clearCart();
    setAppliedCoupon(null);

    // Add reward points to user profile
    if (user) {
      const updatedPts = user.rewardPoints + pointsEarned;
      setUser((u) => u ? { ...u, rewardPoints: updatedPts } : null);
      setAllUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, rewardPoints: updatedPts } : u)));
      logUserActivity(user.id, "PLACE_ORDER", `Membuat pesanan #${newOrder.orderNumber} total ${formatPrice(grandTotal)}`);
    }

    // Add notification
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

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setAllOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updatedTimeline = o.timeline.map((t) => {
            if (t.status === newStatus) return { ...t, completed: true, time: "Baru Saja" };
            return t;
          });
          return { ...o, orderStatus: newStatus, timeline: updatedTimeline };
        }
        return o;
      })
    );
    window.dispatchEvent(new Event("storage"));
  };

  // Reviews
  const addReview = (productId: string, rating: number, comment: string, photos: string[] = []) => {
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      productId,
      userId: user?.id || "guest",
      userName: user?.name || "Pencinta Kopi",
      userAvatar: user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      rating,
      comment,
      createdAt: new Date().toISOString(),
      photos,
      helpfulVotes: 0,
    };
    setReviews((prev) => [newRev, ...prev]);
    if (user) logUserActivity(user.id, "ADD_REVIEW", `Memberikan ulasan bintang ${rating} pada produk`);
    window.dispatchEvent(new Event("storage"));
  };

  const adminReplyReview = (reviewId: string, replyText: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              adminReply: {
                repliedAt: new Date().toISOString(),
                comment: replyText,
              },
            }
          : r
      )
    );
    window.dispatchEvent(new Event("storage"));
  };

  const voteHelpful = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, helpfulVotes: r.helpfulVotes + 1 } : r))
    );
  };

  const addCoupon = (c: Coupon) => setCoupons((prev) => [c, ...prev]);
  const updateCoupon = (id: string, updated: Partial<Coupon>) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
  };
  const deleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };
  const toggleCouponStatus = (id: string) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c)));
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
      updatedAt: new Date().toISOString()
    };
    setCmsFaqs((prev) => [...prev, newItem]);
    addCmsAuditLog("TAMBAH_FAQ", `Menambahkan FAQ baru: "${faq.question}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateFaqItem = (id: string, updated: Partial<FaqItem>) => {
    setCmsFaqs((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...updated, updatedAt: new Date().toISOString() } : item
      )
    );
    const existing = cmsFaqs.find(f => f.id === id);
    addCmsAuditLog("EDIT_FAQ", `Mengubah FAQ: "${updated.question || existing?.question || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteFaqItem = (id: string) => {
    const existing = cmsFaqs.find(f => f.id === id);
    setCmsFaqs((prev) => prev.filter((item) => item.id !== id));
    addCmsAuditLog("HAPUS_FAQ", `Menghapus FAQ: "${existing?.question || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const reorderFaqs = (reordered: FaqItem[]) => {
    setCmsFaqs(reordered);
    addCmsAuditLog("URUTKAN_FAQ", `Mengatur ulang urutan FAQ`);
    window.dispatchEvent(new Event("storage"));
  };

  // CMS Store Location Management
  const addStoreLocation = (store: Omit<CmsStore, "id">) => {
    const newItem: CmsStore = {
      ...store,
      id: `st-${Date.now()}`
    };
    setCmsStores((prev) => [...prev, newItem]);
    addCmsAuditLog("TAMBAH_LOKASI", `Menambahkan Store & Roastery baru: "${store.name}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateStoreLocation = (id: string, updated: Partial<CmsStore>) => {
    setCmsStores((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
    const existing = cmsStores.find(s => s.id === id);
    addCmsAuditLog("EDIT_LOKASI", `Mengubah Store & Roastery: "${updated.name || existing?.name || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteStoreLocation = (id: string) => {
    const existing = cmsStores.find(s => s.id === id);
    setCmsStores((prev) => prev.filter((item) => item.id !== id));
    addCmsAuditLog("HAPUS_LOKASI", `Menghapus Store & Roastery: "${existing?.name || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  // CMS Our Story (Timeline) Management
  const addStoryEvent = (story: Omit<OurStoryEvent, "id">) => {
    const newItem: OurStoryEvent = {
      ...story,
      id: `st-story-${Date.now()}`
    };
    setCmsStories((prev) => [...prev, newItem]);
    addCmsAuditLog("TAMBAH_CERITA", `Menambahkan Cerita Kami baru: "${story.title}" (${story.year})`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateStoryEvent = (id: string, updated: Partial<OurStoryEvent>) => {
    setCmsStories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
    const existing = cmsStories.find(s => s.id === id);
    addCmsAuditLog("EDIT_CERITA", `Mengubah Cerita Kami: "${updated.title || existing?.title || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteStoryEvent = (id: string) => {
    const existing = cmsStories.find(s => s.id === id);
    setCmsStories((prev) => prev.filter((item) => item.id !== id));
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
      details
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
    addCmsAuditLog("TAMBAH_BLOG", `Menambahkan artikel/panduan baru: "${post.title}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const updateBlogPost = (id: string, updated: Partial<BlogPost>) => {
    setCmsBlogs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
    const existing = cmsBlogs.find((b) => b.id === id);
    addCmsAuditLog("EDIT_BLOG", `Mengubah artikel/panduan: "${updated.title || existing?.title || id}"`);
    window.dispatchEvent(new Event("storage"));
  };

  const deleteBlogPost = (id: string) => {
    const existing = cmsBlogs.find((b) => b.id === id);
    setCmsBlogs((prev) => prev.filter((item) => item.id !== id));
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
        reviews,
        addReview,
        adminReplyReview,
        voteHelpful,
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
