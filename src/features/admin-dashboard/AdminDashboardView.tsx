import React, { useState, useEffect } from "react";
import {
  BarChart3,
  Package,
  ShoppingBag,
  Users,
  AlertTriangle,
  Plus,
  Trash2,
  Edit,
  ShieldCheck,
  Tag,
  Activity,
  FileSpreadsheet,
  X,
  CheckCircle,
  Search,
  RefreshCw,
  Mail,
  Send,
  Settings,
  ToggleLeft,
  ToggleRight,
  Percent,
  DollarSign,
  Truck,
  Save,
  Store,
  CheckCircle2,
  User as UserIcon,
  Shield,
  Key,
  Eye,
  Lock,
  Unlock,
  UserX,
  Award,
  Ban,
  Clock,
  History,
  HelpCircle,
  MapPin,
  Calendar,
  Globe,
  BookOpen,
  FileText,
  ArrowUp,
  ArrowDown,
  Newspaper,
  Coffee,
  Pin,
  Database,
  Printer,
  Star,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  DashboardWidgetSkeleton,
  DashboardTableSkeleton,
  DashboardChartSkeleton,
} from "../../components/common/SkeletonLoaders";
import { InvoiceModal } from "../../components/shared/InvoiceModal";
import { BrandLogo } from "../../components/brand";
import { AdminRatingsPanel } from "../ratings/AdminRatingsPanel";
import { BOOTSTRAP_ADMIN_EMAIL } from "../../lib/firebase";
import { MOCK_SYSTEM_LOGS } from "../../data/mockData";
import { Product, Coupon, UserProfile, UserStatus, FaqItem, CmsStore, OurStoryEvent, CmsAuditLog, BlogPost, Order, OrderStatus, CategorySlug } from "../../types";
import {
  formatRelativeActivityTime,
  formatSafeDateTime,
  formatSafeTimeOnly,
  isPresenceLive,
  parseFlexibleTimestamp,
} from "../../utils/timeFormat";

const parseMarkdownToHtml = (markdown: string): string => {
  if (!markdown) return "";
  
  let html = markdown
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Bold (**text** or __text__)
  html = html.replace(/(\*\*|__)(.*?)\1/g, "<strong>$2</strong>");

  // Italic (*text* or _text_)
  html = html.replace(/(\*|_)(.*?)\1/g, "<em>$2</em>");

  // Blockquotes (> text)
  html = html.replace(/^\s*&gt;\s+(.*)$/gm, "<blockquote>$1</blockquote>");

  // Bullet Lists (* item or - item)
  html = html.replace(/^\s*[-*]\s+(.*)$/gm, "<li>$1</li>");
  
  // Headers (### text)
  html = html.replace(/^\s*#{3}\s+(.*)$/gm, "<h3>$1</h3>");
  html = html.replace(/^\s*#{2}\s+(.*)$/gm, "<h2>$1</h2>");
  html = html.replace(/^\s*#{1}\s+(.*)$/gm, "<h1>$1</h1>");

  // Newlines/Paragraphs
  html = html.replace(/\n\n+/g, "</p><p>");
  html = html.replace(/\n/g, "<br />");
  
  if (!/^\s*<(h[1-6]|blockquote|p|ul|li)/i.test(html)) {
    html = `<p>${html}</p>`;
  }

  return html;
};

export type AdminDashboardTab =
  | "overview"
  | "users"
  | "products"
  | "orders"
  | "ratings"
  | "inventory"
  | "coupons"
  | "subscribers"
  | "profile"
  | "logs"
  | "cms-faq"
  | "cms-store"
  | "cms-story"
  | "cms-blog"
  | "cms-brew-guide";

interface AdminDashboardViewProps {
  initialTab?: AdminDashboardTab;
  lockedTab?: boolean;
  embeddedInLayout?: boolean;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  initialTab = "overview",
  lockedTab = false,
  embeddedInLayout = false,
}) => {
  const {
    products,
    categories,
    orders,
    coupons = [],
    newsletterSubscribers = [],
    removeNewsletterSubscriber,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    addCoupon,
    updateCoupon,
    deleteCoupon,
    toggleCouponStatus,
    addNotification,
    seedFirestoreData,
    formatPrice,
    user,
    updateProfile,
    allUsers = [],
    allOrders = [],
    activityLogs = [],
    livePresences = [],
    updateUserByAdmin,
    setUserStatusByAdmin,
    deleteUserByAdmin,
    resetUserPasswordByAdmin,
    setUserPointsByAdmin,
    getUserProfileCompletion,
    // CMS Context additions
    cmsFaqs = [],
    addFaqItem,
    updateFaqItem,
    deleteFaqItem,
    reorderFaqs,
    cmsStores = [],
    addStoreLocation,
    updateStoreLocation,
    deleteStoreLocation,
    cmsStories = [],
    addStoryEvent,
    updateStoryEvent,
    deleteStoryEvent,
    cmsAuditLogs = [],
    addCmsAuditLog,
    cmsBlogs = [],
    addBlogPost,
    updateBlogPost,
    deleteBlogPost,
    reviews = [],
  } = useApp();

  const [adminTab, setAdminTab] = useState<AdminDashboardTab>(initialTab);
  useEffect(() => {
    setAdminTab(initialTab);
  }, [initialTab]);
  const [isLoading, setIsLoading] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const systemLogs = MOCK_SYSTEM_LOGS;

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  // Blog / Guide CMS States
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Partial<BlogPost> | null>(null);
  const [blogSearchQuery, setBlogSearchQuery] = useState("");
  const [blogCategoryFilter, setBlogCategoryFilter] = useState("all");
  const [blogStatusFilter, setBlogStatusFilter] = useState("all");
  const [previewingBlog, setPreviewingBlog] = useState<BlogPost | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // FAQ Editor States
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Partial<FaqItem> | null>(null);
  const [faqSearchQuery, setFaqSearchQuery] = useState("");
  const [faqCategoryFilter, setFaqCategoryFilter] = useState("all");
  const [faqStatusFilter, setFaqStatusFilter] = useState("all");

  // Store Editor States
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [editingStore, setEditingStore] = useState<Partial<CmsStore> | null>(null);
  const [storeSearchQuery, setStoreSearchQuery] = useState("");
  const [storeStatusFilter, setStoreStatusFilter] = useState("all");

  // Story Editor States
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [editingStory, setEditingStory] = useState<Partial<OurStoryEvent> | null>(null);
  const [storySearchQuery, setStorySearchQuery] = useState("");
  const [storyStatusFilter, setStoryStatusFilter] = useState("all");

  // Audit Logs Filter
  const [auditLogType, setAuditLogType] = useState<"all" | "system" | "cms" | "user">("all");
  const [auditSearchQuery, setAuditSearchQuery] = useState("");

  // User Management State
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | "customer" | "admin">("all");
  const [userStatusFilter, setUserStatusFilter] = useState<"all" | "Active" | "Suspended" | "Banned">("all");
  const [userSortBy, setUserSortBy] = useState<"newest" | "orders" | "spending" | "name">("newest");
  const [selectedDetailUser, setSelectedDetailUser] = useState<UserProfile | null>(null);
  const [userModalTab, setUserModalTab] = useState<"info" | "orders" | "payments" | "logs">("info");
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<UserProfile | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // Tab switch loading simulation with Skeleton feedback
  const handleTabChange = (tabId: typeof adminTab) => {
    setAdminTab(tabId);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 300);
  };

  const handleRefreshData = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 450);
  };

  // Product Add/Edit Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // New Coupon Modal State
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null);

  // Admin Profile & Store Config State
  const [adminName, setAdminName] = useState(user?.name || "Administrator CoffeeVerse");
  const [adminEmail, setAdminEmail] = useState(user?.email || "admin@coffeeverse.id");
  const [adminPhone, setAdminPhone] = useState(user?.phone || "+62 812-9988-7766");
  const [adminPin, setAdminPin] = useState("8899");
  const [storeName, setStoreName] = useState("CoffeeVerse Specialty Roastery");
  const [storeAddress, setStoreAddress] = useState("Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan");
  const [storeTaxPercent, setStoreTaxPercent] = useState(11);
  const [storeShippingFee, setStoreShippingFee] = useState(15000);
  const [storeSuccessMsg, setStoreSuccessMsg] = useState("");

  // Metrics
  const totalRevenue = orders.reduce((acc, o) => acc + o.grandTotal, 0);
  const totalSold = products.reduce((acc, p) => acc + p.totalSold, 0);
  const lowStockProducts = products.filter((p) => p.stock <= 15);

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct?.name && editingProduct.price) {
      if (editingProduct.id) {
        updateProduct(editingProduct.id, editingProduct);
        addNotification({
          title: "Katalog Produk Diperbarui",
          message: `Produk "${editingProduct.name}" berhasil diupdate.`,
          type: "success",
        });
      } else {
        const thumbUrl = editingProduct.thumbnail || "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80";
        const slugVal = editingProduct.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        addProduct({
          id: `prod-${Date.now()}`,
          slug: slugVal || `prod-${Date.now()}`,
          categoryId: "cat-1",
          sku: `CV-${Date.now().toString().slice(-6)}`,
          barcode: `8997${Date.now().toString().slice(-8)}`,
          weightGrams: Number(editingProduct.weightGrams || 250),
          gallery: editingProduct.gallery && editingProduct.gallery.length > 0 ? editingProduct.gallery : [thumbUrl],
          isActive: true,
          name: editingProduct.name,
          categorySlug: editingProduct.categorySlug || "beans",
          price: Number(editingProduct.price),
          discountPrice: editingProduct.discountPrice ? Number(editingProduct.discountPrice) : undefined,
          description: editingProduct.description || "Kopi spesialti terbaik racikan roaster berpengalaman.",
          thumbnail: thumbUrl,
          stock: Number(editingProduct.stock || 50),
          isBestSeller: Boolean(editingProduct.isBestSeller),
          isFlashSale: Boolean(editingProduct.isFlashSale),
          rating: 5.0,
          reviewCount: 1,
          origin: editingProduct.origin || "Aceh Gayo, Sumatra",
          roastingLevel: editingProduct.roastingLevel || "Medium",
          tasteNotes: editingProduct.tasteNotes || ["Chocolate", "Caramel", "Floral"],
          brand: editingProduct.brand || "CoffeeVerse Roastery",
          grindSizeOptionAvailable: true,
          totalSold: 0,
        });
        addNotification({
          title: "Produk Baru Ditambahkan",
          message: `Produk "${editingProduct.name}" resmi tayang di toko.`,
          type: "success",
        });
      }
      setShowProductModal(false);
      setEditingProduct(null);
    }
  };

  const handleMoveFaq = (index: number, direction: "up" | "down") => {
    const sorted = [...cmsFaqs].sort((a, b) => a.order - b.order);
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < sorted.length) {
      const tempOrder = sorted[index].order;
      sorted[index].order = sorted[targetIndex].order;
      sorted[targetIndex].order = tempOrder;

      reorderFaqs(sorted);
      
      addCmsAuditLog("Penyusunan FAQ", `Mengubah urutan tampil FAQ "${sorted[index].question}" ke posisi #${targetIndex + 1}`);
      addNotification({
        title: "Urutan FAQ Diperbarui",
        message: "Urutan FAQ berhasil diatur ulang.",
        type: "success",
      });
    }
  };

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCoupon?.code && editingCoupon.value) {
      if (editingCoupon.id) {
        updateCoupon(editingCoupon.id, editingCoupon);
        addNotification({
          title: "Voucher Diperbarui",
          message: `Kode promo "${editingCoupon.code}" telah disesuaikan.`,
          type: "success",
        });
      } else {
        const newC: Coupon = {
          id: `coup-${Date.now()}`,
          code: editingCoupon.code.toUpperCase().trim(),
          description: editingCoupon.description || `Diskon promo spesial ${editingCoupon.code}`,
          type: editingCoupon.type || "percentage",
          value: Number(editingCoupon.value),
          minPurchase: Number(editingCoupon.minPurchase || 50000),
          maxDiscount: editingCoupon.maxDiscount ? Number(editingCoupon.maxDiscount) : undefined,
          expirationDate: editingCoupon.expirationDate || "2026-12-31",
          usageCount: 0,
          usageLimit: Number(editingCoupon.usageLimit || 500),
          isActive: true,
        };
        addCoupon(newC);
        addNotification({
          title: "Voucher Promo Dibuat",
          message: `Kode promo "${newC.code}" siap digunakan pelanggan.`,
          type: "success",
        });
      }
      setShowCouponModal(false);
      setEditingCoupon(null);
    }
  };

  const handleSaveAdminProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
    });
    setStoreSuccessMsg("Pengaturan profil admin dan operasional toko berhasil disimpan!");
    addNotification({
      title: "Pengaturan Toko & Admin Disimpan",
      message: "Data profil admin dan parameter toko telah diperbarui.",
      type: "success",
    });
    setTimeout(() => setStoreSuccessMsg(""), 4000);
  };

  // State for Custom modern delete confirmation modal
  const [deleteConfirm, setDeleteConfirm] = useState<{
    show: boolean;
    type: "faq" | "store" | "story" | "blog" | "brew-guide";
    id: string;
    title: string;
  } | null>(null);

  // Execute CMS deletion securely and trigger success alerts and real-time updates
  const executeDelete = () => {
    if (!deleteConfirm) return;
    const { type, id, title } = deleteConfirm;

    if (type === "faq") {
      deleteFaqItem(id);
      addCmsAuditLog("Hapus FAQ", `Menghapus FAQ: "${title}"`);
    } else if (type === "store") {
      deleteStoreLocation(id);
      addCmsAuditLog("Hapus Store", `Menghapus store: "${title}"`);
    } else if (type === "story") {
      deleteStoryEvent(id);
      addCmsAuditLog("Hapus Cerita", `Menghapus cerita milestone: "${title}"`);
    } else if (type === "blog" || type === "brew-guide") {
      deleteBlogPost(id);
      addCmsAuditLog("Hapus Blog/Panduan", `Menghapus artikel/panduan: "${title}"`);
    }

    addNotification({
      title: "Item Berhasil Dihapus",
      message: "Article deleted successfully.",
      type: "success",
    });

    setDeleteConfirm(null);
  };

  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;

    if (!editingFaq.question?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Pertanyaan FAQ tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingFaq.answer?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Jawaban FAQ tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingFaq.category?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Kategori FAQ tidak boleh kosong.",
        type: "error",
      });
      return;
    }

    const isDuplicate = cmsFaqs.some(
      (f) =>
        f.id !== editingFaq.id &&
        f.question.toLowerCase().trim() === editingFaq.question?.toLowerCase().trim()
    );
    if (isDuplicate) {
      addNotification({
        title: "Duplikasi Terdeteksi",
        message: "Pertanyaan FAQ ini sudah pernah didaftarkan.",
        type: "error",
      });
      return;
    }

    const faqData = {
      question: editingFaq.question.trim(),
      answer: editingFaq.answer.trim(),
      category: editingFaq.category.trim(),
      order: Number(editingFaq.order) || cmsFaqs.length + 1,
      status: editingFaq.status || "Published",
      metaTitle: editingFaq.metaTitle?.trim() || "",
      metaDescription: editingFaq.metaDescription?.trim() || "",
      keywords: editingFaq.keywords?.trim() || "",
    };

    if (editingFaq.id) {
      updateFaqItem(editingFaq.id, faqData);
      addNotification({
        title: "FAQ Diperbarui",
        message: `FAQ "${faqData.question}" berhasil disimpan secara real-time.`,
        type: "success",
      });
    } else {
      addFaqItem(faqData);
      addNotification({
        title: "FAQ Ditambahkan",
        message: `FAQ baru berhasil didaftarkan secara real-time.`,
        type: "success",
      });
    }

    setShowFaqModal(false);
    setEditingFaq(null);
  };

  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;

    if (!editingBlog.title?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Judul artikel tidak boleh kosong.",
        type: "error",
      });
      return;
    }

    if (!editingBlog.content?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Isi artikel tidak boleh kosong.",
        type: "error",
      });
      return;
    }

    const finalSlug = editingBlog.slug?.trim() || editingBlog.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    let parsedTags: string[] = [];
    if (typeof editingBlog.tags === "string") {
      parsedTags = (editingBlog.tags as string).split(",").map(t => t.trim()).filter(Boolean);
    } else if (Array.isArray(editingBlog.tags)) {
      parsedTags = editingBlog.tags;
    }

    let parsedGallery: string[] = [];
    if (typeof editingBlog.galleryImages === "string") {
      parsedGallery = (editingBlog.galleryImages as string).split(",").map(g => g.trim()).filter(Boolean);
    } else if (Array.isArray(editingBlog.galleryImages)) {
      parsedGallery = editingBlog.galleryImages;
    }

    const blogData = {
      title: editingBlog.title.trim(),
      slug: finalSlug,
      category: editingBlog.category || "Cerita Origin",
      author: editingBlog.author?.trim() || "Admin CoffeeVerse",
      authorRole: editingBlog.authorRole?.trim() || "Spesialis Kopi",
      authorAvatar: editingBlog.authorAvatar?.trim() || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80",
      summary: editingBlog.summary?.trim() || editingBlog.content.slice(0, 150) + "...",
      content: editingBlog.content,
      coverImage: editingBlog.coverImage?.trim() || "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
      readTimeMinutes: Number(editingBlog.readTimeMinutes) || 5,
      tags: parsedTags,
      isPinned: !!editingBlog.isPinned,
      isFeaturedGuide: !!editingBlog.isFeaturedGuide,
      status: editingBlog.status || "Published",
      seoMetaTitle: editingBlog.seoMetaTitle?.trim() || "",
      seoMetaDescription: editingBlog.seoMetaDescription?.trim() || "",
      videoUrl: editingBlog.videoUrl?.trim() || "",
      galleryImages: parsedGallery,
      publishedAt: editingBlog.publishedAt || new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
    };

    if (editingBlog.id) {
      updateBlogPost(editingBlog.id, blogData);
      addCmsAuditLog("Update Artikel", `Memperbarui artikel blog: "${blogData.title}"`);
      addNotification({
        title: "Artikel Diperbarui",
        message: `Artikel "${blogData.title}" berhasil disimpan secara real-time.`,
        type: "success",
      });
    } else {
      addBlogPost(blogData as any);
      addCmsAuditLog("Tambah Artikel", `Menambahkan artikel blog baru: "${blogData.title}"`);
      addNotification({
        title: "Artikel Ditambahkan",
        message: `Artikel "${blogData.title}" berhasil diterbitkan secara real-time.`,
        type: "success",
      });
    }

    setShowBlogModal(false);
    setEditingBlog(null);
  };

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore) return;

    if (!editingStore.name?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Nama Store tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingStore.address?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Alamat tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingStore.city?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Kota tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingStore.province?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Provinsi tidak boleh kosong.",
        type: "error",
      });
      return;
    }

    const isDuplicate = cmsStores.some(
      (s) =>
        s.id !== editingStore.id &&
        s.name.toLowerCase().trim() === editingStore.name?.toLowerCase().trim()
    );
    if (isDuplicate) {
      addNotification({
        title: "Duplikasi Terdeteksi",
        message: "Nama cabang store ini sudah terdaftar.",
        type: "error",
      });
      return;
    }

    const storeData = {
      name: editingStore.name.trim(),
      photo: editingStore.photo || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
      banner: editingStore.banner || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
      address: editingStore.address.trim(),
      city: editingStore.city.trim(),
      province: editingStore.province.trim(),
      mapEmbedUrl: editingStore.mapEmbedUrl?.trim() || "",
      phone: editingStore.phone?.trim() || "+6281299887766",
      whatsapp: editingStore.whatsapp?.trim() || "+6281299887766",
      email: editingStore.email?.trim() || "store@coffeeverse.id",
      hours: editingStore.hours?.trim() || "Senin - Minggu (08:00 - 22:00)",
      description: editingStore.description?.trim() || "",
      isDriveThru: Boolean(editingStore.isDriveThru),
      hasSeating: Boolean(editingStore.hasSeating),
      status: editingStore.status || "Published",
      metaTitle: editingStore.metaTitle?.trim() || "",
      metaDescription: editingStore.metaDescription?.trim() || "",
      keywords: editingStore.keywords?.trim() || "",
      ogImage: editingStore.ogImage?.trim() || "",
    };

    if (editingStore.id) {
      updateStoreLocation(editingStore.id, storeData);
      addNotification({
        title: "Store Diperbarui",
        message: `Cabang "${storeData.name}" berhasil diperbarui secara real-time.`,
        type: "success",
      });
    } else {
      addStoreLocation(storeData);
      addNotification({
        title: "Store Ditambahkan",
        message: `Cabang "${storeData.name}" berhasil didaftarkan secara real-time.`,
        type: "success",
      });
    }

    setShowStoreModal(false);
    setEditingStore(null);
  };

  const handleSaveStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStory) return;

    if (!editingStory.year) {
      addNotification({
        title: "Gagal",
        message: "Tahun milestone tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingStory.title?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Judul tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingStory.subtitle?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Sub-judul tidak boleh kosong.",
        type: "error",
      });
      return;
    }
    if (!editingStory.content?.trim()) {
      addNotification({
        title: "Gagal",
        message: "Isi konten tidak boleh kosong.",
        type: "error",
      });
      return;
    }

    const isDuplicate = cmsStories.some(
      (s) =>
        s.id !== editingStory.id &&
        Number(s.year) === Number(editingStory.year)
    );
    if (isDuplicate) {
      addNotification({
        title: "Duplikasi Terdeteksi",
        message: `Milestone untuk tahun ${editingStory.year} sudah terdaftar.`,
        type: "error",
      });
      return;
    }

    const storyData = {
      year: Number(editingStory.year),
      title: editingStory.title.trim(),
      subtitle: editingStory.subtitle.trim(),
      content: editingStory.content.trim(),
      photo: editingStory.photo || "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
      videoUrl: editingStory.videoUrl?.trim() || "",
      status: editingStory.status || "Published",
      metaTitle: editingStory.metaTitle?.trim() || "",
      metaDescription: editingStory.metaDescription?.trim() || "",
      keywords: editingStory.keywords?.trim() || "",
      ogImage: editingStory.ogImage?.trim() || "",
    };

    if (editingStory.id) {
      updateStoryEvent(editingStory.id, storyData);
      addNotification({
        title: "Milestone Diperbarui",
        message: `Milestone sejarah brand tahun ${storyData.year} berhasil diperbarui.`,
        type: "success",
      });
    } else {
      addStoryEvent(storyData);
      addNotification({
        title: "Milestone Ditambahkan",
        message: `Milestone sejarah brand tahun ${storyData.year} berhasil ditambahkan.`,
        type: "success",
      });
    }

    setShowStoryModal(false);
    setEditingStory(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header (hidden when embedded in AdminLayout) */}
      {!embeddedInLayout && (
      <div className="bg-[#21140F] border border-[#C89B5C]/30 rounded-3xl p-6 sm:p-8 text-[#F5EBDD] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl">
        <div>
          <div className="flex items-center gap-2 text-[#E5C99B] font-mono text-xs font-bold mb-1.5">
            <BrandLogo variant="symbol" tone="light" size="xs" />
            <span>PORTAL DIREKSI & ADMINISTRATOR COFFEEVERSE ELITE</span>
          </div>
          <h1 className="text-2xl font-black font-display">Dashboard Operations Manager</h1>
          <p className="text-xs text-[#E5C99B]/70 mt-1">
            Kelola inventaris roastery, penjualan harian, pesanan real-time, dan log aktivitas sistem.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={async () => {
              const res = await seedFirestoreData();
              addNotification({
                id: Date.now().toString(),
                message: res.message,
                type: res.success ? "success" : "error",
              });
            }}
            className="bg-stone-800 hover:bg-stone-700 text-stone-200 font-semibold px-4 py-3 rounded-2xl text-xs flex items-center gap-2 border border-stone-700 transition-colors whitespace-nowrap"
            title="Sinkronkan katalog awal & CMS ke Firebase Firestore"
          >
            <Database className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Sync Firebase</span>
          </button>

          <button
            onClick={handleRefreshData}
            disabled={isLoading}
            className="bg-zinc-800 hover:bg-zinc-700 text-amber-400 font-bold px-4 py-3 rounded-2xl text-xs flex items-center gap-2 border border-zinc-700 transition-all disabled:opacity-50"
            title="Simulasi Refresh Data Real-Time"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-amber-400" : ""}`} />
            <span className="hidden sm:inline">Refresh Data</span>
          </button>

          <button
            onClick={() => {
              setEditingProduct({
                name: "",
                price: 35000,
                stock: 50,
                categorySlug: "beans",
              });
              setShowProductModal(true);
            }}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>
      )}

      {/* Admin Tabs (hidden when locked inside dedicated AdminLayout route) */}
      {!(embeddedInLayout && lockedTab) && (
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2 text-xs font-bold overflow-x-auto">
        {[
          { id: "overview", label: "Overview & Analytics", icon: BarChart3 },
          { id: "users", label: `Manajemen User (${allUsers.length})`, icon: Users },
          { id: "products", label: `Katalog Produk (${products.length})`, icon: Package },
          { id: "orders", label: `Manajemen Pesanan (${allOrders.length})`, icon: ShoppingBag },
          { id: "ratings", label: `Rating & Ulasan (${reviews.length})`, icon: Star },
          { id: "inventory", label: `Inventaris & Peringatan (${lowStockProducts.length})`, icon: AlertTriangle },
          { id: "coupons", label: `Voucher & Promo (${coupons.length})`, icon: Tag },
          { id: "subscribers", label: `Newsletter (${newsletterSubscribers.length})`, icon: Mail },
          { id: "profile", label: "Pengaturan Profil & Toko", icon: Settings },
          { id: "cms-faq", label: `CMS FAQ (${cmsFaqs.length})`, icon: HelpCircle },
          { id: "cms-blog", label: `CMS Blog (${cmsBlogs.filter(b => b.category !== "Brewing Guide" && b.category !== "Panduan Seduh").length})`, icon: Newspaper },
          { id: "cms-brew-guide", label: `CMS Panduan Seduh (${cmsBlogs.filter(b => b.category === "Brewing Guide" || b.category === "Panduan Seduh").length})`, icon: Coffee },
          { id: "cms-store", label: `CMS Store & Roastery (${cmsStores.length})`, icon: Store },
          { id: "cms-story", label: `CMS Our Story (${cmsStories.length})`, icon: BookOpen },
          { id: "logs", label: "Log & Audit", icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 whitespace-nowrap transition-all ${
                adminTab === tab.id
                  ? "bg-amber-500 text-zinc-950 shadow-md font-extrabold"
                  : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      )}

      {/* Skeleton Loading State */}
      {isLoading ? (
        <div className="space-y-6">
          <DashboardWidgetSkeleton count={4} />
          {adminTab === "overview" ? <DashboardChartSkeleton /> : <DashboardTableSkeleton rows={6} />}
        </div>
      ) : (
        <>
          {/* User Management Tab */}
      {adminTab === "users" && (() => {
        // Filter & Sort Logic
        const filteredUsers = allUsers.filter((u) => {
          const q = userSearchQuery.toLowerCase();
          const matchesSearch =
            !userSearchQuery ||
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phone.toLowerCase().includes(q) ||
            u.id.toLowerCase().includes(q) ||
            (u.username && u.username.toLowerCase().includes(q));

          const matchesRole = userRoleFilter === "all" || u.role === userRoleFilter;
          const matchesStatus = userStatusFilter === "all" || u.status === userStatusFilter;

          return matchesSearch && matchesRole && matchesStatus;
        }).sort((a, b) => {
          if (userSortBy === "newest") {
            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
          }
          if (userSortBy === "name") {
            return a.name.localeCompare(b.name);
          }
          const userAOrders = allOrders.filter((o) => o.userId === a.id);
          const userBOrders = allOrders.filter((o) => o.userId === b.id);
          if (userSortBy === "orders") {
            return userBOrders.length - userAOrders.length;
          }
          if (userSortBy === "spending") {
            const spendA = userAOrders.reduce((acc, o) => acc + (o.paymentStatus === "Paid" ? o.grandTotal : 0), 0);
            const spendB = userBOrders.reduce((acc, o) => acc + (o.paymentStatus === "Paid" ? o.grandTotal : 0), 0);
            return spendB - spendA;
          }
          return 0;
        });

        const activeCustomersCount = allUsers.filter((u) => u.status === "Active" && u.role === "customer").length;
        const suspendedCount = allUsers.filter((u) => u.status !== "Active").length;
        const onlineCount = allUsers.filter((u) =>
          isPresenceLive(u.lastActiveAt || u.lastLogin, u.isOnline, nowTick)
        ).length;

        return (
          <div className="space-y-6">
            {/* User Statistics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm space-y-1">
                <div className="flex justify-between items-center text-zinc-500 text-xs font-bold">
                  <span>Total Pengguna Terdaftar</span>
                  <Users className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-black text-zinc-900 dark:text-white">{allUsers.length} Akun</p>
                <p className="text-[10px] text-zinc-400">Data terisolasi per User ID</p>
              </div>

              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm space-y-1">
                <div className="flex justify-between items-center text-zinc-500 text-xs font-bold">
                  <span>Customer Aktif</span>
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{activeCustomersCount} Akun</p>
                <p className="text-[10px] text-zinc-400">Dapat melakukan transaksi</p>
              </div>

              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm space-y-1">
                <div className="flex justify-between items-center text-zinc-500 text-xs font-bold">
                  <span>User Non-Aktif / Suspended</span>
                  <UserX className="w-4 h-4 text-rose-500" />
                </div>
                <p className="text-2xl font-black text-rose-500">{suspendedCount} Akun</p>
                <p className="text-[10px] text-zinc-400">Dibatasi dari sistem</p>
              </div>

              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm space-y-1">
                <div className="flex justify-between items-center text-zinc-500 text-xs font-bold">
                  <span>Sesi Online Aktif</span>
                  <Activity className="w-4 h-4 text-amber-400 animate-pulse" />
                </div>
                <p className="text-2xl font-black text-amber-500">{onlineCount} User</p>
                <p className="text-[10px] text-zinc-400">Terhubung di platform</p>
              </div>
            </div>

            {/* Filter and Controls Toolbar */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    placeholder="Cari berdasarkan Nama, Username, Email, No. HP, atau User ID..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {/* Role Filter */}
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value as any)}
                    className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-2xl px-3 py-2.5 font-bold focus:outline-none"
                  >
                    <option value="all">Semua Role</option>
                    <option value="customer">Customer Only</option>
                    <option value="admin">Admin Only</option>
                  </select>

                  {/* Status Filter */}
                  <select
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value as any)}
                    className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-2xl px-3 py-2.5 font-bold focus:outline-none"
                  >
                    <option value="all">Semua Status</option>
                    <option value="Active">Status: Active</option>
                    <option value="Suspended">Status: Suspended</option>
                    <option value="Banned">Status: Banned</option>
                  </select>

                  {/* Sort Filter */}
                  <select
                    value={userSortBy}
                    onChange={(e) => setUserSortBy(e.target.value as any)}
                    className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white rounded-2xl px-3 py-2.5 font-bold focus:outline-none"
                  >
                    <option value="newest">Urutkan: Registrasi Terbaru</option>
                    <option value="orders">Urutkan: Pesanan Terbanyak</option>
                    <option value="spending">Urutkan: Spending Terbanyak</option>
                    <option value="name">Urutkan: Nama (A-Z)</option>
                  </select>
                </div>
              </div>

              {/* Data Summary Bar */}
              <div className="flex items-center justify-between text-[11px] text-zinc-500 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                <span>
                  Menampilkan <strong className="text-zinc-900 dark:text-white">{filteredUsers.length}</strong> dari{" "}
                  <strong className="text-zinc-900 dark:text-white">{allUsers.length}</strong> pengguna terdaftar
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  ✓ Mode Isolasi Data Aktif (Data per-user tidak pernah tercampur)
                </span>
              </div>
            </div>

            {/* User Table */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold uppercase">
                    <tr>
                      <th className="p-3">User Profile</th>
                      <th className="p-3">Role & Status</th>
                      <th className="p-3">Poin & Level</th>
                      <th className="p-3">Total Transaksi</th>
                      <th className="p-3">Aktivitas Terakhir</th>
                      <th className="p-3 text-right">Manajemen & Kontrol</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-12 text-zinc-400">
                          Tidak ada data pengguna yang cocok dengan kriteria pencarian.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => {
                        const userOrders = allOrders.filter((o) => o.userId === u.id);
                        const userSpending = userOrders.reduce(
                          (acc, o) => acc + (o.paymentStatus === "Paid" ? o.grandTotal : 0),
                          0
                        );
                        const completion = getUserProfileCompletion ? getUserProfileCompletion(u) : 100;

                        return (
                          <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                            {/* Profile info */}
                            <td className="p-3">
                              <div className="flex items-center gap-3">
                                <div className="relative">
                                  <img
                                    src={u.avatar}
                                    alt={u.name}
                                    className="w-10 h-10 rounded-2xl object-cover border border-amber-500/30"
                                  />
                                  {isPresenceLive(u.lastActiveAt || u.lastLogin, u.isOnline, nowTick) && (
                                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-zinc-900 rounded-full animate-pulse" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-black text-zinc-900 dark:text-white text-sm">{u.name}</p>
                                  <p className="text-[10px] text-zinc-400">
                                    @{u.username || "user"} • {u.email}
                                  </p>
                                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                                    ID: {u.id}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* Role & Status */}
                            <td className="p-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                                      u.role === "admin"
                                        ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                        : "bg-amber-500/20 text-amber-500 border border-amber-500/30"
                                    }`}
                                  >
                                    {u.role}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      u.status === "Active"
                                        ? "bg-emerald-500/15 text-emerald-500"
                                        : u.status === "Suspended"
                                        ? "bg-amber-500/15 text-amber-500"
                                        : "bg-rose-500/15 text-rose-500"
                                    }`}
                                  >
                                    {u.status || "Active"}
                                  </span>
                                </div>
                                <p className="text-[10px] text-zinc-400">Reg: {formatSafeDateTime(u.createdAt)}</p>
                              </div>
                            </td>

                            {/* Points & Level */}
                            <td className="p-3">
                              <div className="space-y-1">
                                <p className="font-black text-amber-500 flex items-center gap-1">
                                  <Award className="w-3.5 h-3.5" /> {u.rewardPoints} Pts
                                </p>
                                <div className="flex items-center gap-2">
                                  <div className="w-16 bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                                    <div
                                      className="bg-amber-500 h-full rounded-full"
                                      style={{ width: `${completion}%` }}
                                    />
                                  </div>
                                  <span className="text-[10px] font-bold text-zinc-400">{completion}%</span>
                                </div>
                              </div>
                            </td>

                            {/* Transaction Info */}
                            <td className="p-3">
                              <div>
                                <p className="font-bold text-zinc-900 dark:text-white">
                                  {userOrders.length} Pesanan
                                </p>
                                <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                  {formatPrice(userSpending)}
                                </p>
                              </div>
                            </td>

                            {/* Last Activity */}
                            <td className="p-3">
                              {(() => {
                                const activityTs = u.lastActiveAt || u.lastLogin;
                                const live = isPresenceLive(activityTs, u.isOnline, nowTick);
                                return (
                                  <div className="text-[10px] text-zinc-400 space-y-0.5">
                                    <p className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                                      <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                                      <span>{formatRelativeActivityTime(activityTs, nowTick)}</span>
                                    </p>
                                    {u.lastActivityDesc && (
                                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-1 max-w-[190px]" title={u.lastActivityDesc}>
                                        {u.lastActivityDesc}
                                      </p>
                                    )}
                                    <p className={live ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                                      {live
                                        ? `🟢 Online${u.lastActivityPage ? ` • ${u.lastActivityPage}` : ""}`
                                        : `Offline • ${formatSafeDateTime(activityTs)}`}
                                    </p>
                                  </div>
                                );
                              })()}
                            </td>

                            {/* Action Buttons */}
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Detail Button */}
                                <button
                                  onClick={() => {
                                    setSelectedDetailUser(u);
                                    setUserModalTab("info");
                                  }}
                                  className="p-1.5 bg-amber-500/10 hover:bg-amber-500 hover:text-zinc-950 text-amber-500 rounded-xl transition-all"
                                  title="Lihat Detail Profil & Data Isolasi User"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>

                                {/* Edit Button */}
                                <button
                                  onClick={() => setEditingUser(u)}
                                  className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-zinc-600 dark:text-zinc-300 rounded-xl transition-all"
                                  title="Edit Informasi User"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>

                                {/* Status Toggle Button (Suspend/Activate) */}
                                <button
                                  onClick={() => {
                                    const nextStatus: UserStatus = u.status === "Active" ? "Suspended" : "Active";
                                    setUserStatusByAdmin(u.id, nextStatus);
                                  }}
                                  className={`p-1.5 rounded-xl transition-all ${
                                    u.status === "Active"
                                      ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-zinc-950"
                                      : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white"
                                  }`}
                                  title={u.status === "Active" ? "Suspend Akun Ini" : "Aktifkan Kembali Akun Ini"}
                                >
                                  {u.status === "Active" ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                                </button>

                                {/* Reset Password */}
                                <button
                                  onClick={() => {
                                    const tempPass = resetUserPasswordByAdmin(u.id);
                                    if (tempPass) {
                                      addNotification({
                                        title: "Kata Sandi Di-reset",
                                        message: `Kata sandi sementara untuk ${u.name}: ${tempPass}`,
                                        type: "info",
                                      });
                                    }
                                  }}
                                  className="p-1.5 bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white rounded-xl transition-all"
                                  title="Reset Kata Sandi User"
                                >
                                  <Key className="w-4 h-4" />
                                </button>

                                {/* Delete User (Protected: cannot delete self or bootstrap admin) */}
                                {u.id !== user?.id &&
                                  u.email?.toLowerCase() !== BOOTSTRAP_ADMIN_EMAIL.toLowerCase() && (
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteUser(u)}
                                    disabled={isDeletingUser}
                                    className="p-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all disabled:opacity-50"
                                    title="Hapus Akun User Permanen"
                                    aria-label={`Hapus akun ${u.name}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}
      {adminTab === "overview" && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm">
              <span className="text-xs text-zinc-500 font-bold">Total Omset Penjualan</span>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {formatPrice(totalRevenue)}
              </p>
              <span className="text-[10px] text-emerald-500 font-bold">+18.4% dari bulan lalu</span>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm">
              <span className="text-xs text-zinc-500 font-bold">Total Terjual (Cup/Pack)</span>
              <p className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{totalSold} Unit</p>
              <span className="text-[10px] text-zinc-400">Dari 12 kategori roastery</span>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm">
              <span className="text-xs text-zinc-500 font-bold">Total Transaksi</span>
              <p className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{orders.length} Pesanan</p>
              <span className="text-[10px] text-amber-500 font-bold">Rate sukses 98.2%</span>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-3xl shadow-sm">
              <span className="text-xs text-zinc-500 font-bold">Peringatan Stok Menipis</span>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
                {lowStockProducts.length} Produk
              </p>
              <span className="text-[10px] text-rose-500 font-bold">Perlu Restock Segera</span>
            </div>
          </div>

          {/* Real-Time Aktivitas Terakhir Monitor */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Live Website Opens & Visitor Sessions */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-zinc-900 dark:text-white">
                      Aktivitas Terakhir Website (Real-Time)
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      Otomatis tercatat setiap website dibuka atau berpindah halaman
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {livePresences.filter((p) => isPresenceLive(p.updatedAt, p.isOnline, nowTick)).length} Sesi Aktif
                </span>
              </div>

              {livePresences.length === 0 ? (
                <p className="text-xs text-zinc-400 py-8 text-center">
                  Menunggu sesi pembukaan website...
                </p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {livePresences.slice(0, 10).map((p) => {
                    const live = isPresenceLive(p.updatedAt, p.isOnline, nowTick);
                    return (
                      <div
                        key={p.sessionId}
                        className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${live ? "bg-emerald-500 animate-pulse" : "bg-zinc-400"}`} />
                            <span className="font-black text-zinc-900 dark:text-white truncate">
                              {p.displayName}
                            </span>
                            <span
                              className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                p.userType === "admin"
                                  ? "bg-purple-500/15 text-purple-500"
                                  : p.userType === "customer"
                                  ? "bg-amber-500/15 text-amber-500"
                                  : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
                              }`}
                            >
                              {p.userType === "guest" ? "Tamu" : p.userType}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-600 dark:text-zinc-300 truncate">
                            {p.lastAction}
                          </p>
                          <p className="text-[10px] text-zinc-400">
                            Halaman: <strong className="text-amber-600 dark:text-amber-400">{p.currentPage}</strong> • {p.deviceLabel || "Web Browser"}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className={`text-[10px] font-bold block ${live ? "text-emerald-500" : "text-zinc-400"}`}>
                            {formatRelativeActivityTime(p.updatedAt, nowTick)}
                          </span>
                          <span className="text-[9px] text-zinc-400 font-mono">
                            {formatSafeTimeOnly(p.updatedAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Latest Logged User Activities */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-amber-500" />
                  <div>
                    <h3 className="text-sm font-black text-zinc-900 dark:text-white">
                      Jejak Aktivitas Akun Terbaru
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      Riwayat buka situs, navigasi, login, keranjang, dan transaksi
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTabChange("logs")}
                  className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  Lihat Semua Log
                </button>
              </div>

              {activityLogs.length === 0 ? (
                <p className="text-xs text-zinc-400 py-8 text-center">Belum ada aktivitas tercatat.</p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {activityLogs.slice(0, 8).map((lg) => {
                    const actor = allUsers.find((u) => u.id === lg.userId);
                    return (
                      <div
                        key={lg.id}
                        className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
                              {lg.action}
                            </span>
                            <span className="font-bold text-zinc-900 dark:text-white truncate">
                              {actor ? actor.name : lg.userId}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            {lg.description}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300 block">
                            {formatRelativeActivityTime(lg.timestamp, nowTick)}
                          </span>
                          <span className="text-[9px] text-zinc-400 font-mono">
                            {formatSafeTimeOnly(lg.timestamp)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Low Stock Warning Banner */}
          {lowStockProducts.length > 0 && (
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-3xl p-6 text-xs space-y-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-extrabold text-sm">
                <AlertTriangle className="w-5 h-5" />
                <span>Peringatan Inventaris Roastery Menipis!</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-rose-200 dark:border-rose-950 flex justify-between items-center">
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-white">{p.name}</p>
                      <p className="text-[10px] text-zinc-400">Sisa Stok: <strong className="text-rose-500">{p.stock} pack</strong></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Products CRUD Tab */}
      {adminTab === "products" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">Daftar Produk Kopi & Merchandise</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold uppercase">
                <tr>
                  <th className="p-3">Produk</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Harga</th>
                  <th className="p-3">Stok</th>
                  <th className="p-3">Terjual</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <td className="p-3 flex items-center gap-3">
                      <img src={p.thumbnail} alt={p.name} className="w-10 h-10 rounded-xl object-cover" />
                      <div>
                        <p className="font-bold text-zinc-900 dark:text-white">{p.name}</p>
                        <p className="text-[10px] text-zinc-400">{p.brand}</p>
                      </div>
                    </td>
                    <td className="p-3 font-semibold text-amber-600">{p.categorySlug}</td>
                    <td className="p-3 font-bold text-zinc-900 dark:text-white">{formatPrice(p.discountPrice || p.price)}</td>
                    <td className="p-3">
                      <span className={`font-bold px-2 py-0.5 rounded ${p.stock <= 15 ? "bg-rose-500/20 text-rose-500" : "text-emerald-500"}`}>
                        {p.stock} Unit
                      </span>
                    </td>
                    <td className="p-3 font-mono">{p.totalSold}</td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setShowProductModal(true);
                        }}
                        className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-amber-500"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="p-1.5 bg-rose-500/10 rounded-lg text-rose-500 hover:bg-rose-500 hover:text-white"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Manager Tab */}
      {adminTab === "orders" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">Ubah Status & Cetak Invoice Pesanan</h2>
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-mono font-bold text-amber-600">{o.orderNumber}</p>
                  <p className="text-zinc-500">
                    {o.shippingAddress.recipientName} • Total {formatPrice(o.grandTotal)} • {o.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(o)}
                    className="bg-amber-500/15 hover:bg-amber-500 hover:text-zinc-950 text-amber-700 dark:text-amber-300 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak Invoice</span>
                  </button>
                  <span className="font-bold text-zinc-500">Status:</span>
                  <select
                    value={o.orderStatus}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                    className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-1.5 font-extrabold text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="Pending">Pending (Menunggu Pembayaran)</option>
                    <option value="Processing">Processing (Diproses)</option>
                    <option value="Packed">Packed (Dikemas di Roastery)</option>
                    <option value="Shipped">Shipped (Dalam Pengiriman)</option>
                    <option value="Delivered">Delivered (Tiba di Tujuan)</option>
                    <option value="Completed">Completed (Selesai)</option>
                    <option value="Cancelled">Cancelled (Dibatalkan)</option>
                    <option value="Refunded">Refunded (Dana Dikembalikan)</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rating & Ulasan Moderation Tab */}
      {adminTab === "ratings" && <AdminRatingsPanel />}

      {/* Newsletter Subscribers Tab */}
      {adminTab === "subscribers" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                <Mail className="w-3.5 h-3.5" />
                <span>Langganan Newsletter Live Feed</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display">
                Daftar Email Pelanggan Newsletter Kopi ({newsletterSubscribers.length})
              </h2>
              <p className="text-xs text-zinc-500">
                Email yang diinput pengguna di footer website secara otomatis tersimpan di portal admin ini.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  addNotification({
                    title: "Promo Blast Terkirim",
                    message: `Berhasil mengirimkan voucher promo 20% ke ${newsletterSubscribers.length} email terdaftar!`,
                    type: "success",
                  });
                }}
                disabled={newsletterSubscribers.length === 0}
                className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-4 py-2 rounded-2xl text-xs flex items-center gap-2 shadow-sm disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Blast Promo Diskon</span>
              </button>
            </div>
          </div>

          {newsletterSubscribers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 font-extrabold uppercase tracking-wider">
                    <th className="py-3 px-4">No.</th>
                    <th className="py-3 px-4">Alamat Email Pelanggan</th>
                    <th className="py-3 px-4">Waktu Berlangganan</th>
                    <th className="py-3 px-4">Sumber Form</th>
                    <th className="py-3 px-4 text-center">Status Send</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-medium">
                  {newsletterSubscribers.map((sub, idx) => (
                    <tr key={sub.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-zinc-400">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-white font-mono">{sub.email}</td>
                      <td className="py-3.5 px-4 text-zinc-500">{sub.subscribedAt}</td>
                      <td className="py-3.5 px-4">
                        <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2.5 py-1 rounded-full text-[10px] font-bold">
                          {sub.source || "Website Footer"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold">
                          ✓ Terdaftar
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => removeNewsletterSubscriber(sub.id)}
                          className="p-1.5 text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                          title="Hapus Subscriber"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-2">
              <Mail className="w-10 h-10 text-zinc-400 mx-auto" />
              <p className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Belum Ada Email Newsletter Terdaftar</p>
              <p className="text-[11px] text-zinc-500">
                Email yang diisi oleh pengunjung pada form footer akan otomatis muncul di sini.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Voucher & Promo Tab */}
      {adminTab === "coupons" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                <Tag className="w-3.5 h-3.5" />
                <span>Kelola Kode Voucher & Diskon</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display">
                Manajemen Voucher & Promo ({coupons.length})
              </h2>
              <p className="text-xs text-zinc-500">
                Buat kode promo, atur batas klaim, dan aktifkan/nonaktifkan diskon spesial pelanggan.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingCoupon({
                  code: "",
                  description: "",
                  type: "percentage",
                  value: 20,
                  minPurchase: 50000,
                  maxDiscount: 20000,
                  expirationDate: "2026-12-31",
                  usageLimit: 500,
                  isActive: true,
                });
                setShowCouponModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Voucher Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coupons.map((c) => (
              <div
                key={c.id}
                className={`p-5 rounded-3xl border transition-all ${
                  c.isActive
                    ? "bg-zinc-50 dark:bg-zinc-800/50 border-amber-500/40 shadow-sm"
                    : "bg-zinc-100/60 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 opacity-60"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono font-black text-sm text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-xl">
                    {c.code}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleCouponStatus(c.id)}
                      className={`p-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 ${
                        c.isActive ? "text-emerald-500 bg-emerald-500/10" : "text-zinc-400 bg-zinc-200 dark:bg-zinc-800"
                      }`}
                      title={c.isActive ? "Nonaktifkan Voucher" : "Aktifkan Voucher"}
                    >
                      {c.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={() => {
                        setEditingCoupon(c);
                        setShowCouponModal(true);
                      }}
                      className="p-1.5 text-zinc-400 hover:text-amber-500 rounded-xl"
                      title="Edit Voucher"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteCoupon(c.id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-500 rounded-xl"
                      title="Hapus Voucher"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-2 mb-3">
                  {c.description}
                </p>

                <div className="space-y-1.5 text-[11px] border-t border-zinc-200/60 dark:border-zinc-700/60 pt-3 text-zinc-500 font-medium">
                  <div className="flex justify-between">
                    <span>Tipe Potongan:</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 uppercase">
                      {c.type === "percentage" ? `${c.value}% Off` : c.type === "fixed" ? formatPrice(c.value) : "Gratis Ongkir"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Min. Belanja:</span>
                    <span className="font-mono font-bold">{formatPrice(c.minPurchase)}</span>
                  </div>
                  {c.maxDiscount && (
                    <div className="flex justify-between">
                      <span>Maks. Diskon:</span>
                      <span className="font-mono">{formatPrice(c.maxDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Penggunaan:</span>
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                      {c.usageCount} / {c.usageLimit}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Berlaku s/d:</span>
                    <span>{c.expirationDate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin Profile & Store Settings Tab */}
      {adminTab === "profile" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 max-w-4xl">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-500" />
              <span>Pengaturan Profil Administrator & Toko</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Atur kredensial akun administrator, identitas roastery, serta parameter ongkir & pajak.
            </p>
          </div>

          {storeSuccessMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{storeSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveAdminProfile} className="space-y-6 text-xs">
            {/* Admin Profile Section */}
            <div className="space-y-4 bg-zinc-50 dark:bg-zinc-800/40 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <h3 className="font-bold text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <UserIcon className="w-4 h-4" /> Kredensial Administrator
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Nama Administrator:</label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Email Resmi Admin:</label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">No. Kontak Darurat Operasional:</label>
                  <input
                    type="text"
                    required
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">PIN Keamanan Akses Portal Admin:</label>
                  <input
                    type="password"
                    required
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Store Config Section */}
            <div className="space-y-4 bg-zinc-50 dark:bg-zinc-800/40 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <h3 className="font-bold text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <Store className="w-4 h-4" /> Informasi & Operasional Roastery Toko
              </h3>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Nama Brand Toko / Roastery:</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Alamat Gudang & Roastery Utama:</label>
                <textarea
                  rows={2}
                  required
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Pajak Pertambahan Nilai (PB1/PPN %):</label>
                  <input
                    type="number"
                    required
                    value={storeTaxPercent}
                    onChange={(e) => setStoreTaxPercent(Number(e.target.value))}
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Tarif Standar Ongkos Kirim (Rp):</label>
                  <input
                    type="number"
                    required
                    value={storeShippingFee}
                    onChange={(e) => setStoreShippingFee(Number(e.target.value))}
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-6 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan Administrator & Toko</span>
            </button>
          </form>
        </div>
      )}

      {/* CMS FAQ Tab */}
      {adminTab === "cms-faq" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Pengaturan FAQ & Konten Informasi</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display">
                Manajemen FAQ ({cmsFaqs.length})
              </h2>
              <p className="text-xs text-zinc-500">
                Kelola tanya jawab umum bagi pengunjung. Anda dapat menyusun ulang urutan tampil secara instan.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingFaq({
                  question: "",
                  answer: "",
                  category: "Umum",
                  order: cmsFaqs.length + 1,
                  status: "Published",
                  metaTitle: "",
                  metaDescription: "",
                  keywords: "",
                });
                setShowFaqModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah FAQ Baru</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={faqSearchQuery}
                onChange={(e) => setFaqSearchQuery(e.target.value)}
                placeholder="Cari FAQ..."
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
              />
            </div>
            <select
              value={faqCategoryFilter}
              onChange={(e) => setFaqCategoryFilter(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 font-semibold focus:outline-none w-full sm:w-auto text-zinc-900 dark:text-white"
            >
              <option value="all">Semua Kategori</option>
              {Array.from(new Set(cmsFaqs.map((f) => f.category))).map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              value={faqStatusFilter}
              onChange={(e) => setFaqStatusFilter(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 font-semibold focus:outline-none w-full sm:w-auto text-zinc-900 dark:text-white"
            >
              <option value="all">Semua Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Hidden">Hidden</option>
            </select>
          </div>

          {/* FAQ List */}
          <div className="space-y-4">
            {(() => {
              const filtered = cmsFaqs
                .filter((f) => {
                  const matchesSearch =
                    f.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) ||
                    f.answer.toLowerCase().includes(faqSearchQuery.toLowerCase());
                  const matchesCat = faqCategoryFilter === "all" || f.category === faqCategoryFilter;
                  const matchesStatus = faqStatusFilter === "all" || f.status === faqStatusFilter;
                  return matchesSearch && matchesCat && matchesStatus;
                })
                .sort((a, b) => a.order - b.order);

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-12 text-zinc-400 bg-zinc-50 dark:bg-zinc-950/20 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs">
                    Tidak ada FAQ yang cocok dengan filter Anda.
                  </div>
                );
              }

              return (
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filtered.map((faq, index) => (
                    <div
                      key={faq.id}
                      className="p-4 bg-zinc-50/50 dark:bg-zinc-900/30 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                            {faq.category}
                          </span>
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                              faq.status === "Published"
                                ? "bg-emerald-500/10 text-emerald-500"
                                : faq.status === "Draft"
                                ? "bg-amber-500/10 text-amber-500"
                                : "bg-rose-500/10 text-rose-500"
                            }`}
                          >
                            {faq.status}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-400">
                            Order #{faq.order}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-zinc-900 dark:text-white text-xs">
                          {faq.question}
                        </h4>
                        <div className="text-[11px] text-zinc-500 line-clamp-2 pr-4">
                          {faq.answer.replace(/[*#`_\-]/g, "")}
                        </div>
                      </div>

                      {/* Controls & Ordering */}
                      <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto">
                        {/* Reorder Buttons */}
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveFaq(cmsFaqs.indexOf(faq), "up")}
                          className="p-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-amber-500 disabled:opacity-30"
                          title="Pindahkan ke atas"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === filtered.length - 1}
                          onClick={() => handleMoveFaq(cmsFaqs.indexOf(faq), "down")}
                          className="p-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-amber-500 disabled:opacity-30"
                          title="Pindahkan ke bawah"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        {/* Status Toggle directly */}
                        <button
                          type="button"
                          onClick={() => {
                            const newStatus = faq.status === "Published" ? "Draft" : "Published";
                            updateFaqItem(faq.id, { status: newStatus });
                            addCmsAuditLog("Ubah Status FAQ", `Mengubah status FAQ "${faq.question}" menjadi ${newStatus}`);
                            addNotification({
                              title: "Status FAQ Diperbarui",
                              message: `FAQ "${faq.question}" kini berstatus ${newStatus}.`,
                              type: "success",
                            });
                          }}
                          className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                            faq.status === "Published" ? "text-emerald-500 bg-emerald-500/10" : "text-zinc-400 bg-zinc-100 dark:bg-zinc-800"
                          }`}
                          title="Toggle Status Published / Draft"
                        >
                          {faq.status === "Published" ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingFaq(faq);
                            setShowFaqModal(true);
                          }}
                          className="p-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-amber-500"
                          title="Edit FAQ"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeleteConfirm({
                              show: true,
                              type: "faq",
                              id: faq.id,
                              title: faq.question,
                            });
                          }}
                          className="p-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-all"
                          title="Hapus FAQ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* CMS Blog Tab */}
      {adminTab === "cms-blog" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
                <Newspaper className="w-3.5 h-3.5" />
                <span>Pengaturan Jurnal, Berita & Artikel</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display">
                Manajemen Blog ({cmsBlogs.filter(b => b.category !== "Brewing Guide" && b.category !== "Panduan Seduh").length})
              </h2>
              <p className="text-xs text-zinc-500">
                Kelola artikel, berita promo, cerita origin, dan konten edukasi untuk para pecinta kopi CoffeeVerse.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingBlog({
                  title: "",
                  slug: "",
                  category: "Cerita Origin",
                  author: "Admin CoffeeVerse",
                  authorRole: "Head of Content",
                  authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80",
                  summary: "",
                  content: "",
                  coverImage: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
                  readTimeMinutes: 5,
                  tags: [],
                  isPinned: false,
                  status: "Published",
                  seoMetaTitle: "",
                  seoMetaDescription: "",
                  galleryImages: [],
                  videoUrl: "",
                });
                setShowBlogModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-md shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Artikel Baru</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={blogSearchQuery}
                onChange={(e) => setBlogSearchQuery(e.target.value)}
                placeholder="Cari artikel berdasarkan judul, summary, atau tag..."
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
              />
            </div>
            <select
              value={blogCategoryFilter}
              onChange={(e) => setBlogCategoryFilter(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 font-semibold focus:outline-none w-full sm:w-auto text-zinc-900 dark:text-white text-xs"
            >
              <option value="all">Semua Kategori</option>
              <option value="Cerita Origin">Cerita Origin</option>
              <option value="Edukasi Roasting">Edukasi Roasting</option>
            </select>
            <select
              value={blogStatusFilter}
              onChange={(e) => setBlogStatusFilter(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 font-semibold focus:outline-none w-full sm:w-auto text-zinc-900 dark:text-white text-xs"
            >
              <option value="all">Semua Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold">
                  <th className="p-4">Cover</th>
                  <th className="p-4">Judul & Ringkasan</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Penulis</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Featured</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
                {cmsBlogs
                  .filter(b => b.category !== "Brewing Guide" && b.category !== "Panduan Seduh")
                  .filter(b => {
                    const matchesSearch = b.title.toLowerCase().includes(blogSearchQuery.toLowerCase()) || 
                                          b.summary.toLowerCase().includes(blogSearchQuery.toLowerCase());
                    const matchesCategory = blogCategoryFilter === "all" || b.category === blogCategoryFilter;
                    const matchesStatus = blogStatusFilter === "all" || (b.status || "Published") === blogStatusFilter;
                    return matchesSearch && matchesCategory && matchesStatus;
                  })
                  .map((post) => (
                    <tr key={post.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                      <td className="p-4 align-top">
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-16 h-10 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800"
                          referrerPolicy="no-referrer"
                        />
                      </td>
                      <td className="p-4 align-top max-w-sm space-y-1">
                        <div className="font-bold text-zinc-900 dark:text-white line-clamp-1">{post.title}</div>
                        <div className="text-[11px] text-zinc-400 line-clamp-2">{post.summary}</div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {post.tags.map(t => (
                            <span key={t} className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-500">#{t}</span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 align-top font-semibold text-zinc-700 dark:text-zinc-300">
                        {post.category}
                      </td>
                      <td className="p-4 align-top">
                        <div className="font-semibold text-zinc-950 dark:text-zinc-100">{post.author}</div>
                        <div className="text-[10px] text-zinc-500">{post.authorRole}</div>
                      </td>
                      <td className="p-4 align-top">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-black ${
                          post.status === "Draft"
                            ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {post.status || "Published"}
                        </span>
                      </td>
                      <td className="p-4 align-top">
                        <button
                          onClick={() => {
                            updateBlogPost(post.id, { isPinned: !post.isPinned });
                            addNotification({
                              message: post.isPinned ? "Artikel berhasil di-unpin." : "Artikel berhasil di-pin di halaman utama.",
                              type: "success"
                            });
                          }}
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-xl text-[10px] font-bold transition-all ${
                            post.isPinned
                              ? "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-400/40"
                              : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          <span>{post.isPinned ? "Pinned" : "Pin"}</span>
                        </button>
                      </td>
                      <td className="p-4 align-top text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setPreviewingBlog(post);
                            setShowPreviewModal(true);
                          }}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 transition-colors"
                          title="Preview Artikel"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingBlog(post);
                            setShowBlogModal(true);
                          }}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-amber-600 dark:text-amber-400 transition-colors"
                          title="Edit Artikel"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteConfirm({
                              show: true,
                              type: "blog",
                              id: post.id,
                              title: post.title
                            });
                          }}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-rose-600 dark:text-rose-400 transition-colors"
                          title="Hapus Artikel"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CMS Brewing Guide Tab */}
      {adminTab === "cms-brew-guide" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
                <Coffee className="w-3.5 h-3.5" />
                <span>Pengaturan Panduan Menyeduh Kopi Manual</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display">
                Manajemen Panduan Seduh ({cmsBlogs.filter(b => b.category === "Brewing Guide" || b.category === "Panduan Seduh").length})
              </h2>
              <p className="text-xs text-zinc-500">
                Kelola teknik penyeduhan (V60, Aeropress, French Press, dll), resep emas, rasio air, dan langkah penyajian instan.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingBlog({
                  title: "",
                  slug: "",
                  category: "Panduan Seduh",
                  author: "Head Barista Alex",
                  authorRole: "Technical Brewer",
                  authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                  summary: "",
                  content: "",
                  coverImage: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
                  readTimeMinutes: 5,
                  tags: [],
                  isFeaturedGuide: false,
                  status: "Published",
                  seoMetaTitle: "",
                  seoMetaDescription: "",
                  galleryImages: [],
                  videoUrl: "",
                });
                setShowBlogModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-md shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Panduan Seduh</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={blogSearchQuery}
                onChange={(e) => setBlogSearchQuery(e.target.value)}
                placeholder="Cari panduan berdasarkan judul atau resep..."
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
              />
            </div>
            <select
              value={blogStatusFilter}
              onChange={(e) => setBlogStatusFilter(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 font-semibold focus:outline-none w-full sm:w-auto text-zinc-900 dark:text-white text-xs"
            >
              <option value="all">Semua Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold">
                  <th className="p-4">Cover</th>
                  <th className="p-4">Judul Panduan</th>
                  <th className="p-4">Penulis</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Featured Guide</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
                {cmsBlogs
                  .filter(b => b.category === "Brewing Guide" || b.category === "Panduan Seduh")
                  .filter(b => {
                    const matchesSearch = b.title.toLowerCase().includes(blogSearchQuery.toLowerCase()) || 
                                          b.summary.toLowerCase().includes(blogSearchQuery.toLowerCase());
                    const matchesStatus = blogStatusFilter === "all" || (b.status || "Published") === blogStatusFilter;
                    return matchesSearch && matchesStatus;
                  })
                  .map((post) => (
                    <tr key={post.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                      <td className="p-4 align-top">
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-16 h-10 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800"
                          referrerPolicy="no-referrer"
                        />
                      </td>
                      <td className="p-4 align-top max-w-sm space-y-1">
                        <div className="font-bold text-zinc-900 dark:text-white line-clamp-1">{post.title}</div>
                        <div className="text-[11px] text-zinc-400 line-clamp-2">{post.summary}</div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {post.tags.map(t => (
                            <span key={t} className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-500">#{t}</span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 align-top">
                        <div className="font-semibold text-zinc-950 dark:text-zinc-100">{post.author}</div>
                        <div className="text-[10px] text-zinc-500">{post.authorRole}</div>
                      </td>
                      <td className="p-4 align-top">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-black ${
                          post.status === "Draft"
                            ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {post.status || "Published"}
                        </span>
                      </td>
                      <td className="p-4 align-top">
                        <button
                          onClick={() => {
                            updateBlogPost(post.id, { isFeaturedGuide: !post.isFeaturedGuide });
                            addNotification({
                              message: post.isFeaturedGuide ? "Panduan berhasil dihapus dari featured." : "Panduan berhasil ditandai sebagai Featured Guide.",
                              type: "success"
                            });
                          }}
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-xl text-[10px] font-bold transition-all ${
                            post.isFeaturedGuide
                              ? "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-400/40"
                              : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          <span>{post.isFeaturedGuide ? "Featured" : "Featured?"}</span>
                        </button>
                      </td>
                      <td className="p-4 align-top text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setPreviewingBlog(post);
                            setShowPreviewModal(true);
                          }}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 transition-colors"
                          title="Preview Panduan"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingBlog(post);
                            setShowBlogModal(true);
                          }}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-amber-600 dark:text-amber-400 transition-colors"
                          title="Edit Panduan"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteConfirm({
                              show: true,
                              type: "brew-guide",
                              id: post.id,
                              title: post.title
                            });
                          }}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-rose-600 dark:text-rose-400 transition-colors"
                          title="Hapus Panduan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CMS Store Tab */}
      {adminTab === "cms-store" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
                <Store className="w-3.5 h-3.5" />
                <span>Kelola Cabang Roastery & Store</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display">
                Manajemen Outlet / Cabang ({cmsStores.length})
              </h2>
              <p className="text-xs text-zinc-500">
                Tambah atau edit lokasi store fisik, jam operasional, galeri foto, serta tautan langsung chat WhatsApp dan peta Google Maps.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingStore({
                  name: "",
                  photo: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
                  banner: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
                  address: "",
                  city: "",
                  province: "",
                  mapEmbedUrl: "",
                  phone: "+6281299887766",
                  whatsapp: "+6281299887766",
                  email: "store@coffeeverse.id",
                  hours: "Senin - Minggu (08:00 - 22:00)",
                  description: "",
                  isDriveThru: false,
                  hasSeating: true,
                  status: "Published",
                  metaTitle: "",
                  metaDescription: "",
                  keywords: "",
                  ogImage: "",
                });
                setShowStoreModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Store Baru</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={storeSearchQuery}
                onChange={(e) => setStoreSearchQuery(e.target.value)}
                placeholder="Cari Store berdasarkan Nama, Kota, atau Alamat..."
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
              />
            </div>
            <select
              value={storeStatusFilter}
              onChange={(e) => setStoreStatusFilter(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 font-semibold focus:outline-none w-full sm:w-auto text-zinc-900 dark:text-white"
            >
              <option value="all">Semua Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Hidden">Hidden</option>
            </select>
          </div>

          {/* Store List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(() => {
              const filtered = cmsStores.filter((st) => {
                const matchesSearch =
                  st.name.toLowerCase().includes(storeSearchQuery.toLowerCase()) ||
                  st.city.toLowerCase().includes(storeSearchQuery.toLowerCase()) ||
                  st.address.toLowerCase().includes(storeSearchQuery.toLowerCase());
                const matchesStatus = storeStatusFilter === "all" || st.status === storeStatusFilter;
                return matchesSearch && matchesStatus;
              });

              if (filtered.length === 0) {
                return (
                  <div className="col-span-2 text-center py-12 text-zinc-400 bg-zinc-50 dark:bg-zinc-950/20 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs">
                    Tidak ada store yang cocok dengan filter Anda.
                  </div>
                );
              }

              return filtered.map((st) => (
                <div
                  key={st.id}
                  className="bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-xs"
                >
                  <div className="space-y-3">
                    <img
                      src={st.photo}
                      alt={st.name}
                      className="w-full h-40 object-cover rounded-xl border border-zinc-200 dark:border-zinc-800"
                    />
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`text-[9px] font-extrabold px-2 py-0.5 rounded ${
                            st.status === "Published"
                              ? "bg-emerald-500/10 text-emerald-500"
                              : st.status === "Draft"
                              ? "bg-amber-500/10 text-amber-500"
                              : "bg-rose-500/10 text-rose-500"
                          }`}
                        >
                          {st.status}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400">
                          {st.isDriveThru && (
                            <span className="bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded">
                              Drive-Thru
                            </span>
                          )}
                          {st.hasSeating && (
                            <span className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                              In-Store Seating
                            </span>
                          )}
                        </div>
                      </div>
                      <h3 className="text-sm font-black text-zinc-900 dark:text-white">
                        {st.name}
                      </h3>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase mt-0.5">
                        {st.city}, {st.province}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1.5 line-clamp-2">
                        {st.address}
                      </p>
                      <p className="text-[11px] text-zinc-700 dark:text-zinc-300 font-bold flex items-center gap-1 mt-2">
                        <Clock className="w-3.5 h-3.5 text-amber-500" /> {st.hours}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-3 mt-2">
                    <div className="text-[11px] text-zinc-400 font-medium">
                      WA: <strong className="font-mono text-zinc-700 dark:text-zinc-300">{st.whatsapp}</strong>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const newStatus = st.status === "Published" ? "Draft" : "Published";
                          updateStoreLocation(st.id, { status: newStatus });
                          addCmsAuditLog("Ubah Status Store", `Mengubah status store "${st.name}" menjadi ${newStatus}`);
                          addNotification({
                            title: "Status Store Diperbarui",
                            message: `Store "${st.name}" kini berstatus ${newStatus}.`,
                            type: "success",
                          });
                        }}
                        className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                          st.status === "Published" ? "text-emerald-500 bg-emerald-500/10" : "text-zinc-400 bg-zinc-100 dark:bg-zinc-800"
                        }`}
                        title="Toggle Status Published / Draft"
                      >
                        {st.status === "Published" ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingStore(st);
                          setShowStoreModal(true);
                        }}
                        className="p-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-amber-500"
                        title="Edit Cabang"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeleteConfirm({
                            show: true,
                            type: "store",
                            id: st.id,
                            title: st.name,
                          });
                        }}
                        className="p-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-all"
                        title="Hapus Cabang"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      {/* CMS Our Story Tab */}
      {adminTab === "cms-story" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Pengaturan Milestone & Sejarah Brand</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display">
                Manajemen Cerita Kami / Timeline ({cmsStories.length})
              </h2>
              <p className="text-xs text-zinc-500">
                Atur tonggak sejarah brand CoffeeVerse dari awal pendirian hingga ekspansi internasional. Diurutkan otomatis berdasarkan tahun.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingStory({
                  year: new Date().getFullYear(),
                  title: "",
                  subtitle: "",
                  content: "",
                  photo: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
                  videoUrl: "",
                  status: "Published",
                  metaTitle: "",
                  metaDescription: "",
                  keywords: "",
                  ogImage: "",
                });
                setShowStoryModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Milestone Baru</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={storySearchQuery}
                onChange={(e) => setStorySearchQuery(e.target.value)}
                placeholder="Cari Cerita berdasarkan Tahun, Judul, atau Konten..."
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
              />
            </div>
            <select
              value={storyStatusFilter}
              onChange={(e) => setStoryStatusFilter(e.target.value)}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 font-semibold focus:outline-none w-full sm:w-auto text-zinc-900 dark:text-white"
            >
              <option value="all">Semua Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Hidden">Hidden</option>
            </select>
          </div>

          {/* Story Timeline List */}
          <div className="space-y-4">
            {(() => {
              const filtered = cmsStories
                .filter((st) => {
                  const matchesSearch =
                    st.year.toString().includes(storySearchQuery) ||
                    st.title.toLowerCase().includes(storySearchQuery.toLowerCase()) ||
                    st.subtitle.toLowerCase().includes(storySearchQuery.toLowerCase()) ||
                    st.content.toLowerCase().includes(storySearchQuery.toLowerCase());
                  const matchesStatus = storyStatusFilter === "all" || st.status === storyStatusFilter;
                  return matchesSearch && matchesStatus;
                })
                .sort((a, b) => b.year - a.year); // newest year first

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-12 text-zinc-400 bg-zinc-50 dark:bg-zinc-950/20 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs">
                    Tidak ada cerita yang cocok dengan filter Anda.
                  </div>
                );
              }

              return (
                <div className="relative border-l border-zinc-200 dark:border-zinc-800 ml-4 pl-6 space-y-8 py-2">
                  {filtered.map((st) => (
                    <div key={st.id} className="relative group">
                      {/* Bullet on Timeline */}
                      <span className="absolute -left-[31px] top-1.5 w-4.5 h-4.5 bg-amber-500 border-4 border-white dark:border-zinc-900 rounded-full shadow-md z-10" />

                      <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col md:flex-row gap-5 items-start">
                        <img
                          src={st.photo}
                          alt={st.title}
                          className="w-full md:w-36 h-28 object-cover rounded-xl border border-zinc-200 dark:border-zinc-800 shrink-0 shadow-xs"
                        />

                        <div className="space-y-2 flex-1 w-full text-xs">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <span className="text-base font-black text-amber-500 font-mono">
                                {st.year}
                              </span>
                              <span
                                className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                                  st.status === "Published"
                                    ? "bg-emerald-500/10 text-emerald-500"
                                    : st.status === "Draft"
                                    ? "bg-amber-500/10 text-amber-500"
                                    : "bg-rose-500/10 text-rose-500"
                                }`}
                              >
                                {st.status}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const newStatus = st.status === "Published" ? "Draft" : "Published";
                                  updateStoryEvent(st.id, { status: newStatus });
                                  addCmsAuditLog("Ubah Status Cerita", `Mengubah status cerita milestone ${st.year} menjadi ${newStatus}`);
                                  addNotification({
                                    title: "Status Cerita Diperbarui",
                                    message: `Cerita tahun "${st.year}" kini berstatus ${newStatus}.`,
                                    type: "success",
                                  });
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                                  st.status === "Published" ? "text-emerald-500 bg-emerald-500/10" : "text-zinc-400 bg-zinc-100 dark:bg-zinc-800"
                                }`}
                                title="Toggle Status Published / Draft"
                              >
                                {st.status === "Published" ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingStory(st);
                                  setShowStoryModal(true);
                                }}
                                className="p-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-amber-500"
                                title="Edit Cerita"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteConfirm({
                                    show: true,
                                    type: "story",
                                    id: st.id,
                                    title: `${st.year} - ${st.title}`,
                                  });
                                }}
                                className="p-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-all"
                                title="Hapus Cerita"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <h3 className="text-sm font-black text-zinc-900 dark:text-white">
                            {st.title}
                          </h3>
                          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                            {st.subtitle}
                          </p>
                          <div 
                            className="text-[11px] text-zinc-500 prose dark:prose-invert line-clamp-3 leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: parseMarkdownToHtml(st.content) }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Audit & Logs Tab */}
      {adminTab === "logs" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>Log & Jejak Audit Portal Direksi</span>
              </div>
              <h2 className="text-lg font-black text-zinc-900 dark:text-white font-display font-black">
                Portal Log & Audit Terintegrasi
              </h2>
              <p className="text-xs text-zinc-500">
                Pantau riwayat operasi sistem, perubahan konten CMS, otentikasi login, serta pelacakan manipulasi data terisolasi secara real-time.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-2 text-[11px] font-bold">
              <div className="bg-zinc-50 dark:bg-zinc-800 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-center font-bold">
                <span className="text-zinc-400 block uppercase text-[8px]">Sistem Log</span>
                <span className="text-amber-500 text-sm font-black font-mono">{systemLogs.length}</span>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-center font-bold">
                <span className="text-zinc-400 block uppercase text-[8px]">CMS Audit</span>
                <span className="text-purple-500 text-sm font-black font-mono">{cmsAuditLogs.length}</span>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-center font-bold">
                <span className="text-zinc-400 block uppercase text-[8px]">User Aktivitas</span>
                <span className="text-emerald-500 text-sm font-black font-mono">{activityLogs.length}</span>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditSearchQuery}
                onChange={(e) => setAuditSearchQuery(e.target.value)}
                placeholder="Cari log berdasarkan aktivitas, rincian, atau pengirim..."
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
              />
            </div>
            
            <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl shrink-0">
              {(["all", "system", "cms", "user"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAuditLogType(type)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all uppercase ${
                    auditLogType === type
                      ? "bg-amber-500 text-zinc-950 font-extrabold"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  {type === "all" ? "Semua" : type === "system" ? "Sistem" : type === "cms" ? "CMS Audit" : "User Aktivitas"}
                </button>
              ))}
            </div>
          </div>

          {/* Log Timeline */}
          <div className="bg-zinc-50 dark:bg-zinc-950/20 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 overflow-hidden max-h-[500px] overflow-y-auto">
            {(() => {
              // Combine and normalize all logs
              const normalizedSystem = systemLogs.map((l) => ({
                id: `sys-${l.id}`,
                type: "system",
                timestamp: l.timestamp,
                subject: l.user,
                action: l.action,
                details: `Modul: ${l.module} | Status: ${l.status} | IP: ${l.ipAddress}`,
                badgeColor: l.status === "Error" ? "bg-rose-500/15 text-rose-500 border border-rose-500/20" : l.status === "Warning" ? "bg-amber-500/15 text-amber-500 border border-amber-500/20" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500",
              }));

              const normalizedCms = cmsAuditLogs.map((l) => ({
                id: `cms-${l.id}`,
                type: "cms",
                timestamp: l.timestamp,
                subject: l.adminEmail,
                action: l.action,
                details: l.details,
                badgeColor: "bg-purple-500/15 text-purple-500 border border-purple-500/20",
              }));

              const normalizedUser = activityLogs.map((l) => {
                const associatedUser = allUsers.find((u) => u.id === l.userId);
                return {
                  id: `usr-${l.id}`,
                  type: "user",
                  timestamp: l.timestamp,
                  subject: associatedUser ? `${associatedUser.name} (${associatedUser.email})` : `User ID: ${l.userId}`,
                  action: l.action,
                  details: `${l.description}${l.ipAddress ? ` | IP: ${l.ipAddress}` : ""}`,
                  badgeColor: "bg-emerald-500/15 text-emerald-500 border border-emerald-500/20",
                };
              });

              const allNormalized = [...normalizedSystem, ...normalizedCms, ...normalizedUser]
                .filter((l) => {
                  if (auditLogType !== "all" && l.type !== auditLogType) return false;
                  
                  const q = auditSearchQuery.toLowerCase();
                  return (
                    l.subject.toLowerCase().includes(q) ||
                    l.action.toLowerCase().includes(q) ||
                    l.details.toLowerCase().includes(q)
                  );
                })
                .sort(
                  (a, b) =>
                    (parseFlexibleTimestamp(b.timestamp) ?? 0) -
                    (parseFlexibleTimestamp(a.timestamp) ?? 0)
                );

              if (allNormalized.length === 0) {
                return (
                  <p className="text-center py-12 text-zinc-400 font-semibold text-xs">
                    Tidak ditemukan log atau audit trail yang cocok.
                  </p>
                );
              }

              return (
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 space-y-1">
                  {allNormalized.map((log) => (
                    <div key={log.id} className="py-3.5 flex items-start gap-4 text-xs font-medium">
                      <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded shrink-0 ${log.badgeColor}`}>
                        {log.type === "system" ? "System" : log.type === "cms" ? "CMS Audit" : "User"}
                      </span>
                      
                      <div className="flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                          <strong className="text-zinc-900 dark:text-white font-bold">
                            {log.action}
                          </strong>
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {formatRelativeActivityTime(log.timestamp, nowTick)} • {formatSafeDateTime(log.timestamp)}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-semibold">
                          Pelaku: {log.subject}
                        </p>
                        <p className="text-[11px] text-zinc-500 mt-0.5 font-normal">
                          {log.details}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm?.show && (
        <div className="fixed inset-0 z-55 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-sm w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-6 shadow-2xl text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="font-extrabold text-zinc-900 dark:text-white text-base">
                Delete Confirmation
              </h3>
              <p className="text-xs text-zinc-500">
                Are you sure you want to delete this item?
              </p>
              <p className="text-[11px] text-rose-500 font-bold bg-rose-500/5 py-1 rounded-lg">
                This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold py-2.5 rounded-xl text-xs transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-md shadow-rose-500/10"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAQ CMS Modal */}
      {showFaqModal && editingFaq && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-500" />
                <span>{editingFaq.id ? "Edit Konten FAQ" : "Tambah FAQ Baru"}</span>
              </h3>
              <button onClick={() => { setShowFaqModal(false); setEditingFaq(null); }} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFaq} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kategori FAQ:</label>
                  <input
                    type="text"
                    required
                    value={editingFaq.category || ""}
                    onChange={(e) => setEditingFaq({ ...editingFaq, category: e.target.value })}
                    placeholder="Contoh: Pembayaran, Pengiriman, Umum"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nomor Urut Tampil:</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={editingFaq.order || ""}
                    onChange={(e) => setEditingFaq({ ...editingFaq, order: Number(e.target.value) })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Pertanyaan:</label>
                <input
                  type="text"
                  required
                  value={editingFaq.question || ""}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  placeholder="Masukkan pertanyaan FAQ..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Jawaban (Mendukung Markdown):</label>
                <textarea
                  required
                  rows={4}
                  value={editingFaq.answer || ""}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  placeholder="Tuliskan jawaban lengkap di sini..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Status Publikasi:</label>
                  <select
                    value={editingFaq.status || "Published"}
                    onChange={(e) => setEditingFaq({ ...editingFaq, status: e.target.value as any })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Meta Keywords (Opsional):</label>
                  <input
                    type="text"
                    value={editingFaq.keywords || ""}
                    onChange={(e) => setEditingFaq({ ...editingFaq, keywords: e.target.value })}
                    placeholder="faq, bantuan, kopi, shipping"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                <div>
                  <label className="font-bold text-zinc-400 block mb-1">Meta Title SEO (Opsional):</label>
                  <input
                    type="text"
                    value={editingFaq.metaTitle || ""}
                    onChange={(e) => setEditingFaq({ ...editingFaq, metaTitle: e.target.value })}
                    placeholder="Judul SEO..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-zinc-500 dark:text-zinc-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-400 block mb-1">Meta Desc SEO (Opsional):</label>
                  <input
                    type="text"
                    value={editingFaq.metaDescription || ""}
                    onChange={(e) => setEditingFaq({ ...editingFaq, metaDescription: e.target.value })}
                    placeholder="Deskripsi singkat SEO..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 text-zinc-500 dark:text-zinc-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowFaqModal(false); setEditingFaq(null); }}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold py-3 rounded-2xl text-xs transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan FAQ</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Blog Article & Guide Editor Modal */}
      {showBlogModal && editingBlog && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-2xl w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                {editingBlog.category === "Panduan Seduh" || editingBlog.category === "Brewing Guide" ? (
                  <Coffee className="w-4 h-4 text-amber-500 animate-pulse" />
                ) : (
                  <Newspaper className="w-4 h-4 text-amber-500" />
                )}
                <span>{editingBlog.id ? "Edit Konten Jurnal & Panduan" : "Tambah Konten Baru"}</span>
              </h3>
              <button onClick={() => { setShowBlogModal(false); setEditingBlog(null); }} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-4 text-xs text-left">
              {/* Title & Slug */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Judul Artikel:</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.title || ""}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                      setEditingBlog(prev => ({ ...prev, title, slug }));
                    }}
                    placeholder="e.g. Rahasia Menyeduh V60 Ekstraksi Sempurna"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Slug URL (Url Friendly):</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.slug || ""}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, slug: e.target.value }))}
                    placeholder="e.g. rahasia-seduh-v60"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Category & Status & Read Time */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kategori Konten:</label>
                  <select
                    value={editingBlog.category || ""}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Cerita Origin">Cerita Origin</option>
                    <option value="Edukasi Roasting">Edukasi Roasting</option>
                    <option value="Panduan Seduh">Panduan Seduh</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Status Penerbitan:</label>
                  <select
                    value={editingBlog.status || "Published"}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, status: e.target.value as any }))}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Estimasi Baca (Menit):</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingBlog.readTimeMinutes || 5}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, readTimeMinutes: Number(e.target.value) }))}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Author Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nama Penulis:</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.author || ""}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, author: e.target.value }))}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Peran Penulis:</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.authorRole || ""}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, authorRole: e.target.value }))}
                    placeholder="e.g. Head Barista"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Avatar Penulis (URL Image):</label>
                  <input
                    type="text"
                    value={editingBlog.authorAvatar || ""}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, authorAvatar: e.target.value }))}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Cover Image & Video Embedding */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Cover Image URL:</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.coverImage || ""}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, coverImage: e.target.value }))}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Video YouTube URL/ID (Opsional):</label>
                  <input
                    type="text"
                    value={editingBlog.videoUrl || ""}
                    onChange={(e) => setEditingBlog(prev => ({ ...prev, videoUrl: e.target.value }))}
                    placeholder="e.g. dQw4w9WgXcQ atau URL lengkap YouTube"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Summary */}
              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Ringkasan Singkat (Summary):</label>
                <textarea
                  rows={2}
                  value={editingBlog.summary || ""}
                  onChange={(e) => setEditingBlog(prev => ({ ...prev, summary: e.target.value }))}
                  placeholder="Tulis kesimpulan atau ringkasan 1-2 kalimat untuk kartu daftar artikel..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-950 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Content */}
              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Isi Artikel Lengkap (Rich Text / Plain Text):</label>
                <textarea
                  rows={6}
                  required
                  value={editingBlog.content || ""}
                  onChange={(e) => setEditingBlog(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Tulis artikel lengkap di sini. Gunakan baris baru untuk memisahkan paragraf."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-950 dark:text-white focus:outline-none focus:border-amber-500 font-sans"
                />
              </div>

              {/* Tags & Gallery */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Tags (Pisahkan dengan koma):</label>
                  <input
                    type="text"
                    value={Array.isArray(editingBlog.tags) ? editingBlog.tags.join(", ") : ""}
                    onChange={(e) =>
                      setEditingBlog((prev) => ({
                        ...prev,
                        tags: e.target.value ? e.target.value.split(",").map((s) => s.trim()) : [],
                      }))
                    }
                    placeholder="v60, seduh, arabika, kopi"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Galeri Foto URL (Pisahkan dengan koma):</label>
                  <input
                    type="text"
                    value={Array.isArray(editingBlog.galleryImages) ? editingBlog.galleryImages.join(", ") : ""}
                    onChange={(e) =>
                      setEditingBlog((prev) => ({
                        ...prev,
                        galleryImages: e.target.value ? e.target.value.split(",").map((s) => s.trim()) : [],
                      }))
                    }
                    placeholder="URL_FOTO_1, URL_FOTO_2, URL_FOTO_3"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* SEO Metadata Settings */}
              <div className="border border-zinc-200 dark:border-zinc-800 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/20 space-y-3 text-left">
                <span className="font-black text-[10px] tracking-widest text-zinc-400 uppercase block">SEO METADATA SETTINGS</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-0.5">Meta Title:</label>
                    <input
                      type="text"
                      value={editingBlog.seoMetaTitle || ""}
                      onChange={(e) => setEditingBlog(prev => ({ ...prev, seoMetaTitle: e.target.value }))}
                      placeholder="Meta title unik"
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-0.5">Meta Description:</label>
                    <input
                      type="text"
                      value={editingBlog.seoMetaDescription || ""}
                      onChange={(e) => setEditingBlog(prev => ({ ...prev, seoMetaDescription: e.target.value }))}
                      placeholder="Deskripsi singkat untuk SEO Google"
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowBlogModal(false); setEditingBlog(null); }}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold py-3 rounded-2xl text-xs transition-all animate-pulse"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Artikel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Blog CMS Live Preview Modal */}
      {showPreviewModal && previewingBlog && (
        <div className="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 rounded-3xl max-w-4xl w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl my-8 overflow-hidden animate-scale-up">
            {/* Top Banner Control */}
            <div className="flex justify-between items-center bg-zinc-900 text-white px-6 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="bg-amber-500 text-zinc-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase">👁 Live Preview</span>
                <span className="text-xs font-bold text-zinc-300 line-clamp-1">{previewingBlog.title}</span>
              </div>
              <button onClick={() => { setShowPreviewModal(false); setPreviewingBlog(null); }} className="p-1.5 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Actual Article Body Styled Like App's Reader */}
            <div className="p-6 md:p-8 space-y-6 max-h-[80vh] overflow-y-auto text-left">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 text-[10px] font-black px-3 py-1 rounded-full border border-amber-200 dark:border-amber-900/40 uppercase">
                    {previewingBlog.category}
                  </span>
                  <span className="text-[11px] text-zinc-400 font-mono flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    {previewingBlog.publishedAt || "Hari Ini"}
                  </span>
                  {previewingBlog.status === "Draft" && (
                    <span className="bg-zinc-100 dark:bg-zinc-900 text-zinc-500 border border-zinc-200 dark:border-zinc-800 text-[9px] font-bold px-2 py-0.5 rounded">
                      DRAFT
                    </span>
                  )}
                </div>

                <h1 className="text-2xl md:text-4xl font-black font-display text-zinc-900 dark:text-white leading-tight">
                  {previewingBlog.title}
                </h1>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={previewingBlog.authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                      alt={previewingBlog.author}
                      className="w-10 h-10 rounded-full object-cover border border-amber-500/20"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="text-xs font-black text-zinc-900 dark:text-white leading-tight">{previewingBlog.author}</p>
                      <p className="text-[10px] text-zinc-500">{previewingBlog.authorRole || "Spesialis Kopi"}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1 text-zinc-500 font-medium">
                      <Clock className="w-4 h-4 text-amber-500" />
                      {previewingBlog.readTimeMinutes || 5} min baca
                    </span>
                  </div>
                </div>
              </div>

              {/* Cover image mockup */}
              <div className="aspect-[21/9] w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <img
                  src={previewingBlog.coverImage}
                  alt={previewingBlog.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Content */}
              <div className="max-w-3xl mx-auto space-y-6">
                <p className="text-base font-bold text-zinc-700 dark:text-zinc-300 leading-relaxed border-l-4 border-amber-500 pl-4 py-1">
                  {previewingBlog.summary}
                </p>

                <div className="prose prose-zinc dark:prose-invert max-w-none text-xs md:text-sm text-zinc-800 dark:text-zinc-300 leading-relaxed whitespace-pre-line space-y-4 font-sans">
                  {previewingBlog.content}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-zinc-100 dark:border-zinc-800/80">
                  <Tag className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  {previewingBlog.tags && previewingBlog.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 px-3 py-1 rounded-full border border-zinc-200/50 dark:border-zinc-800/80"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Store CMS Modal */}
      {showStoreModal && editingStore && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                <Store className="w-4 h-4 text-amber-500" />
                <span>{editingStore.id ? "Edit Data Cabang/Store" : "Tambah Cabang/Store Baru"}</span>
              </h3>
              <button onClick={() => { setShowStoreModal(false); setEditingStore(null); }} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStore} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nama Cabang / Store:</label>
                  <input
                    type="text"
                    required
                    value={editingStore.name || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, name: e.target.value })}
                    placeholder="Contoh: CoffeeVerse Senopati"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Jam Operasional:</label>
                  <input
                    type="text"
                    required
                    value={editingStore.hours || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, hours: e.target.value })}
                    placeholder="Senin - Minggu (08:00 - 22:00)"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kota:</label>
                  <input
                    type="text"
                    required
                    value={editingStore.city || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, city: e.target.value })}
                    placeholder="Jakarta Selatan"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Provinsi:</label>
                  <input
                    type="text"
                    required
                    value={editingStore.province || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, province: e.target.value })}
                    placeholder="DKI Jakarta"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Status Toko:</label>
                  <select
                    value={editingStore.status || "Published"}
                    onChange={(e) => setEditingStore({ ...editingStore, status: e.target.value as any })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Alamat Lengkap:</label>
                <input
                  type="text"
                  required
                  value={editingStore.address || ""}
                  onChange={(e) => setEditingStore({ ...editingStore, address: e.target.value })}
                  placeholder="Masukkan jalan, nomor, RT/RW..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Foto Utama URL:</label>
                  <input
                    type="text"
                    value={editingStore.photo || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, photo: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Banner URL:</label>
                  <input
                    type="text"
                    value={editingStore.banner || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, banner: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">WhatsApp:</label>
                  <input
                    type="text"
                    value={editingStore.whatsapp || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, whatsapp: e.target.value })}
                    placeholder="+628..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Telepon Kontak:</label>
                  <input
                    type="text"
                    value={editingStore.phone || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, phone: e.target.value })}
                    placeholder="+628..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Email Outlet:</label>
                  <input
                    type="email"
                    value={editingStore.email || ""}
                    onChange={(e) => setEditingStore({ ...editingStore, email: e.target.value })}
                    placeholder="outlet@coffeeverse.id"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Google Maps Embed URL:</label>
                <input
                  type="text"
                  value={editingStore.mapEmbedUrl || ""}
                  onChange={(e) => setEditingStore({ ...editingStore, mapEmbedUrl: e.target.value })}
                  placeholder="https://www.google.com/maps/embed?..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Deskripsi Singkat:</label>
                <textarea
                  rows={2}
                  value={editingStore.description || ""}
                  onChange={(e) => setEditingStore({ ...editingStore, description: e.target.value })}
                  placeholder="Spesialiti kopi, manual brew bar, cozy workspace, roastery terintegrasi..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-6 items-center p-2.5 bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-zinc-800 dark:text-zinc-200">
                  <input
                    type="checkbox"
                    checked={Boolean(editingStore.isDriveThru)}
                    onChange={(e) => setEditingStore({ ...editingStore, isDriveThru: e.target.checked })}
                    className="rounded text-amber-500 focus:ring-amber-500 w-4 h-4 bg-zinc-100 border-zinc-300"
                  />
                  <span>Menyediakan Drive-Thru</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-zinc-800 dark:text-zinc-200">
                  <input
                    type="checkbox"
                    checked={Boolean(editingStore.hasSeating)}
                    onChange={(e) => setEditingStore({ ...editingStore, hasSeating: e.target.checked })}
                    className="rounded text-amber-500 focus:ring-amber-500 w-4 h-4 bg-zinc-100 border-zinc-300"
                  />
                  <span>Menyediakan In-Store Seating</span>
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowStoreModal(false); setEditingStore(null); }}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold py-3 rounded-2xl text-xs transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Store</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Our Story CMS Modal */}
      {showStoryModal && editingStory && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-500" />
                <span>{editingStory.id ? "Edit Cerita Milestone" : "Tambah Milestone Baru"}</span>
              </h3>
              <button onClick={() => { setShowStoryModal(false); setEditingStory(null); }} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStory} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Tahun Milestone:</label>
                  <input
                    type="number"
                    required
                    min="1900"
                    max="2100"
                    value={editingStory.year || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, year: Number(e.target.value) })}
                    placeholder="Contoh: 2021"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Status Publikasi:</label>
                  <select
                    value={editingStory.status || "Published"}
                    onChange={(e) => setEditingStory({ ...editingStory, status: e.target.value as any })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Judul Utama:</label>
                  <input
                    type="text"
                    required
                    value={editingStory.title || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, title: e.target.value })}
                    placeholder="Contoh: Pendirian Pertama"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Sub-Judul / Keterangan:</label>
                  <input
                    type="text"
                    required
                    value={editingStory.subtitle || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, subtitle: e.target.value })}
                    placeholder="Contoh: Garasi Kecil di Bandung"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Foto Ilustrasi URL:</label>
                  <input
                    type="text"
                    value={editingStory.photo || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, photo: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Tautan Video URL (Opsional):</label>
                  <input
                    type="text"
                    value={editingStory.videoUrl || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/..."
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Isi Konten Cerita (Mendukung Markdown):</label>
                <textarea
                  required
                  rows={4}
                  value={editingStory.content || ""}
                  onChange={(e) => setEditingStory({ ...editingStory, content: e.target.value })}
                  placeholder="Ceritakan peristiwa menarik atau pencapaian utama di tahun ini..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-zinc-900 dark:text-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowStoryModal(false); setEditingStory(null); }}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold py-3 rounded-2xl text-xs transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Milestone</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Edit / Add Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-500" />
                <span>{editingProduct?.id ? "Edit Katalog Produk Kopi" : "Tambah Produk Kopi Baru"}</span>
              </h3>
              <button onClick={() => setShowProductModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nama Produk Kopi:</label>
                <input
                  type="text"
                  required
                  value={editingProduct?.name || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  placeholder="Misal: Gayo Wine Process Specialty"
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Brand / Sangrai:</label>
                  <input
                    type="text"
                    value={editingProduct?.brand || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    placeholder="CoffeeVerse Roastery"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kategori Produk:</label>
                  <select
                    value={editingProduct?.categorySlug || "beans"}
                    onChange={(e) => setEditingProduct({ ...editingProduct, categorySlug: e.target.value as CategorySlug })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    <option value="beans">Biji Kopi (Beans)</option>
                    <option value="espresso">Espresso Specialties</option>
                    <option value="latte">Artisan Lattes</option>
                    <option value="cappuccino">Velvet Cappuccino</option>
                    <option value="cold-brew">Cold Brew & Nitro</option>
                    <option value="manual-brew">Manual Brew V60</option>
                    <option value="drip-bag">Drip Bags & Instant</option>
                    <option value="snack">Pastry & Snacks</option>
                    <option value="equipment">Alat Seduh (Equipment)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Tingkat Roasting:</label>
                  <select
                    value={editingProduct?.roastingLevel || "Medium"}
                    onChange={(e) => setEditingProduct({ ...editingProduct, roastingLevel: e.target.value as Product["roastingLevel"] })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="Light">Light Roast</option>
                    <option value="Medium">Medium Roast</option>
                    <option value="Medium Dark">Medium Dark</option>
                    <option value="Dark">Dark Roast</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Asal Kopi (Origin):</label>
                  <input
                    type="text"
                    value={editingProduct?.origin || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, origin: e.target.value })}
                    placeholder="Aceh Gayo / Toraja / Bali"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Harga (Rp):</label>
                  <input
                    type="number"
                    required
                    value={editingProduct?.price || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Diskon (Rp):</label>
                  <input
                    type="number"
                    value={editingProduct?.discountPrice || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, discountPrice: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="Opsional"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Stok Unit:</label>
                  <input
                    type="number"
                    required
                    value={editingProduct?.stock || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none font-bold text-amber-600"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">URL Gambar Produk:</label>
                <input
                  type="text"
                  value={editingProduct?.thumbnail || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, thumbnail: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Deskripsi Produk Kopi:</label>
                <textarea
                  rows={2}
                  value={editingProduct?.description || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  placeholder="Ceritakan cita rasa, proses pengolahan, dan saran penyeduhan..."
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct?.isBestSeller)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })}
                    className="rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span>Tandai Best Seller</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct?.isFlashSale)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isFlashSale: e.target.checked })}
                    className="rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span>Tandai Flash Sale</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs shadow-md mt-2 transition-all"
              >
                Simpan Perubahan Produk
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-500" />
                <span>{editingCoupon?.id ? "Edit Voucher Promo" : "Tambah Voucher Promo Baru"}</span>
              </h3>
              <button onClick={() => setShowCouponModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCoupon} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Kode Voucher (Kapital):</label>
                <input
                  type="text"
                  required
                  value={editingCoupon?.code || ""}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                  placeholder="Misal: COFFEEFREE20"
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white font-mono font-bold uppercase focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Tipe Potongan:</label>
                  <select
                    value={editingCoupon?.type || "percentage"}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, type: e.target.value as any })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="percentage">Persentase (%)</option>
                    <option value="fixed">Nominal Tetap (Rp)</option>
                    <option value="free_shipping">Gratis Ongkir</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nilai Diskon:</label>
                  <input
                    type="number"
                    required
                    value={editingCoupon?.value || 0}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, value: Number(e.target.value) })}
                    placeholder="20 atau 25000"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Min. Belanja (Rp):</label>
                  <input
                    type="number"
                    value={editingCoupon?.minPurchase || 50000}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, minPurchase: Number(e.target.value) })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Maks. Diskon (Rp):</label>
                  <input
                    type="number"
                    value={editingCoupon?.maxDiscount || ""}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, maxDiscount: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="Opsional"
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Batas Kuota Penggunaan:</label>
                  <input
                    type="number"
                    value={editingCoupon?.usageLimit || 500}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, usageLimit: Number(e.target.value) })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Tanggal Kadaluarsa:</label>
                  <input
                    type="date"
                    value={editingCoupon?.expirationDate || "2026-12-31"}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, expirationDate: e.target.value })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Keterangan Voucher:</label>
                <textarea
                  rows={2}
                  value={editingCoupon?.description || ""}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, description: e.target.value })}
                  placeholder="Misal: Diskon 20% khusus pembelian biji kopi single origin"
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs shadow-md mt-2 transition-all"
              >
                Simpan Voucher
              </button>
            </form>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {selectedDetailUser && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-2xl w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-6 shadow-2xl my-8">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-4">
                <img
                  src={selectedDetailUser.avatar}
                  alt={selectedDetailUser.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-500"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-zinc-900 dark:text-white text-base font-display">
                      {selectedDetailUser.name}
                    </h3>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                        selectedDetailUser.role === "admin"
                          ? "bg-purple-500/20 text-purple-400"
                          : "bg-amber-500/20 text-amber-500"
                      }`}
                    >
                      {selectedDetailUser.role}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedDetailUser.status === "Active"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {selectedDetailUser.status || "Active"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    @{selectedDetailUser.username || "user"} • {selectedDetailUser.email} • {selectedDetailUser.phone}
                  </p>
                  <p className="text-[10px] font-mono text-amber-500 mt-0.5">ID: {selectedDetailUser.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDetailUser(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-2 text-xs font-bold">
              {[
                { id: "info", label: "Informasi Profil & Alamat", icon: UserIcon },
                {
                  id: "orders",
                  label: `Riwayat Pesanan (${allOrders.filter((o) => o.userId === selectedDetailUser.id).length})`,
                  icon: ShoppingBag,
                },
                {
                  id: "payments",
                  label: "Riwayat Pembayaran",
                  icon: DollarSign,
                },
                {
                  id: "logs",
                  label: "Log Aktivitas User",
                  icon: History,
                },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setUserModalTab(t.id as any)}
                    className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all ${
                      userModalTab === t.id
                        ? "bg-amber-500 text-zinc-950 font-black"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Body */}
            <div className="space-y-4 text-xs">
              {userModalTab === "info" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                    <div>
                      <p className="text-zinc-400 text-[10px] uppercase font-bold">Reward Points</p>
                      <p className="text-amber-500 font-black text-sm">{selectedDetailUser.rewardPoints} Pts</p>
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[10px] uppercase font-bold">Member Level</p>
                      <p className="text-zinc-900 dark:text-white font-black text-sm">
                        {selectedDetailUser.tier || "Silver"}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[10px] uppercase font-bold">Kode Referral</p>
                      <p className="text-zinc-900 dark:text-white font-mono font-bold text-sm">
                        {selectedDetailUser.referralCode || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[10px] uppercase font-bold">Tanggal Registrasi</p>
                      <p className="text-zinc-700 dark:text-zinc-300 font-semibold">
                        {formatSafeDateTime(selectedDetailUser.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[10px] uppercase font-bold">Aktivitas Terakhir</p>
                      <p className="text-zinc-700 dark:text-zinc-300 font-semibold">
                        {formatRelativeActivityTime(
                          selectedDetailUser.lastActiveAt || selectedDetailUser.lastLogin,
                          nowTick
                        )}{" "}
                        ({formatSafeDateTime(selectedDetailUser.lastActiveAt || selectedDetailUser.lastLogin)})
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[10px] uppercase font-bold">Status Kehadiran</p>
                      {(() => {
                        const live = isPresenceLive(
                          selectedDetailUser.lastActiveAt || selectedDetailUser.lastLogin,
                          selectedDetailUser.isOnline,
                          nowTick
                        );
                        return (
                          <p className={live ? "text-emerald-500 font-bold" : "text-zinc-400"}>
                            {live
                              ? `🟢 Online${selectedDetailUser.lastActivityPage ? ` (${selectedDetailUser.lastActivityPage})` : ""}`
                              : "Offline"}
                          </p>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Shipping Addresses */}
                  <div>
                    <h4 className="font-bold text-zinc-900 dark:text-white text-xs mb-2">
                      Alamat Pengiriman Terdaftar ({selectedDetailUser.addresses?.length || 0}):
                    </h4>
                    {!selectedDetailUser.addresses || selectedDetailUser.addresses.length === 0 ? (
                      <p className="text-zinc-400 text-[11px] italic bg-zinc-50 dark:bg-zinc-800/30 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        Pengguna ini belum menambahkan alamat pengiriman.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {selectedDetailUser.addresses.map((addr) => (
                          <div
                            key={addr.id}
                            className="bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-amber-600 dark:text-amber-400">{addr.label}</span>
                              {addr.isPrimary && (
                                <span className="bg-emerald-500/20 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-full">
                                  Utama
                                </span>
                              )}
                            </div>
                            <p className="text-zinc-800 dark:text-zinc-200 font-semibold">{addr.recipientName} ({addr.phone})</p>
                            <p className="text-zinc-400 text-[11px]">
                              {addr.fullAddress}, {addr.city}, {addr.province} {addr.postalCode}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {userModalTab === "orders" && (() => {
                const uOrders = allOrders.filter((o) => o.userId === selectedDetailUser.id);
                return (
                  <div className="space-y-3">
                    {uOrders.length === 0 ? (
                      <p className="text-center py-8 text-zinc-400">
                        User ini belum pernah melakukan pemesanan (Akun Bersih / Kosong).
                      </p>
                    ) : (
                      uOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-amber-600 dark:text-amber-400">{ord.orderNumber || ord.id}</span>
                              <span className="text-[10px] text-zinc-400">{ord.createdAt}</span>
                            </div>
                            <p className="text-zinc-500 text-[10px] mt-0.5">
                              {ord.items.map((i) => `${i.product.name} (x${i.quantity})`).join(", ")}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-zinc-900 dark:text-white">{formatPrice(ord.grandTotal)}</p>
                            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                              {ord.orderStatus}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })()}

              {userModalTab === "payments" && (() => {
                const uPayments = allOrders.filter(
                  (o) => o.userId === selectedDetailUser.id && o.paymentStatus === "Paid"
                );
                return (
                  <div className="space-y-3">
                    {uPayments.length === 0 ? (
                      <p className="text-center py-8 text-zinc-400">Belum ada riwayat pembayaran lunas.</p>
                    ) : (
                      uPayments.map((ord) => (
                        <div
                          key={ord.id}
                          className="bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-zinc-900 dark:text-white">Order {ord.id}</p>
                            <p className="text-zinc-400 text-[10px]">Metode: {ord.paymentMethod.toUpperCase()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-emerald-500">{formatPrice(ord.grandTotal)}</p>
                            <p className="text-[10px] text-zinc-400">{ord.createdAt}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })()}

              {userModalTab === "logs" && (() => {
                const uLogs = activityLogs.filter((l) => l.userId === selectedDetailUser.id);
                return (
                  <div className="space-y-2">
                    {uLogs.length === 0 ? (
                      <p className="text-center py-8 text-zinc-400">Belum ada catatan aktivitas.</p>
                    ) : (
                      uLogs.map((lg) => (
                        <div
                          key={lg.id}
                          className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px]"
                        >
                          <div>
                            <span className="font-bold text-amber-500">{lg.action}</span>
                            <p className="text-zinc-600 dark:text-zinc-300">{lg.description}</p>
                          </div>
                          <span className="text-zinc-400 text-[10px] text-right">
                            {formatRelativeActivityTime(lg.timestamp, nowTick)} • {formatSafeTimeOnly(lg.timestamp)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* User Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                <Edit className="w-4 h-4 text-amber-500" />
                <span>Edit Informasi Account User</span>
              </h3>
              <button onClick={() => setEditingUser(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingUser) {
                  updateUserByAdmin(editingUser.id, editingUser);
                  setEditingUser(null);
                  addNotification({
                    title: "Profil User Diperbarui",
                    message: `Data user "${editingUser.name}" telah berhasil diupdate.`,
                    type: "success",
                  });
                }
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Nama Lengkap:</label>
                <input
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Username:</label>
                <input
                  type="text"
                  value={editingUser.username || ""}
                  onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                  className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Email:</label>
                  <input
                    type="email"
                    required
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">No. HP:</label>
                  <input
                    type="text"
                    required
                    value={editingUser.phone}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Role System:</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Status Akun:</label>
                  <select
                    value={editingUser.status || "Active"}
                    onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as any })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Banned">Banned</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-zinc-800 dark:text-zinc-200 block mb-1">Reward Points:</label>
                  <input
                    type="number"
                    value={editingUser.rewardPoints || 0}
                    onChange={(e) => setEditingUser({ ...editingUser, rewardPoints: Number(e.target.value) })}
                    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2.5 text-xs text-amber-500 font-bold focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs shadow-md mt-2 transition-all"
              >
                Simpan Perubahan User
              </button>
            </form>
          </div>
        </div>
      )}

      {/* In-App Delete User Confirmation Modal */}
      {pendingDeleteUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-modal-title"
        >
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="delete-user-modal-title"
                    className="text-base font-black text-zinc-900 dark:text-white"
                  >
                    Hapus Akun Permanen?
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Tindakan ini tidak dapat dibatalkan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => setPendingDeleteUser(null)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50"
                aria-label="Tutup dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/70 rounded-2xl p-3.5 flex items-center gap-3">
              <img
                src={pendingDeleteUser.avatar}
                alt={pendingDeleteUser.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover bg-zinc-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                  {pendingDeleteUser.name}
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {pendingDeleteUser.email}
                </p>
                <p className="text-[10px] font-mono text-amber-600 dark:text-amber-400 uppercase">
                  {pendingDeleteUser.role} · ID: {pendingDeleteUser.id}
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Profil pengguna, riwayat chat AI Barista, status kehadiran real-time, keranjang, dan
              wishlist terisolasi milik akun ini akan dibersihkan dari database serta dicatat dalam
              log audit admin.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => setPendingDeleteUser(null)}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={async () => {
                  const target = pendingDeleteUser;
                  if (!target) return;
                  setIsDeletingUser(true);
                  const res = await deleteUserByAdmin(target.id);
                  setIsDeletingUser(false);
                  if (res.success) {
                    if (selectedDetailUser?.id === target.id) setSelectedDetailUser(null);
                    if (editingUser?.id === target.id) setEditingUser(null);
                    setPendingDeleteUser(null);
                  }
                }}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md flex items-center gap-2 transition-colors disabled:opacity-60"
              >
                <Trash2 className={`w-3.5 h-3.5 ${isDeletingUser ? "animate-pulse" : ""}`} />
                <span>{isDeletingUser ? "Menghapus..." : "Hapus Permanen"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {invoiceOrder && (
        <InvoiceModal
          order={invoiceOrder}
          formatPrice={formatPrice}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  );
};
