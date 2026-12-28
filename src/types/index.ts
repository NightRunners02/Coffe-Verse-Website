export type Role = "admin" | "customer";
export type UserStatus = "Active" | "Suspended" | "Banned";

export type Language = "ID" | "EN";
export type Currency = "IDR" | "USD";

export interface UserActivityLog {
  id: string;
  userId: string;
  action: string;
  description: string;
  timestamp: string;
  ipAddress?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  status: UserStatus;
  avatar: string;
  coverImage?: string;
  gender?: "Male" | "Female" | "Other";
  birthday?: string;
  bio?: string;
  rewardPoints: number;
  tier: "Silver" | "Gold" | "Platinum" | "Black Diamond";
  referralCode: string;
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  addresses: Address[];
  createdAt: string;
  lastLogin?: string;
  lastActiveAt?: string;
  lastActivityPage?: string;
  lastActivityDesc?: string;
  isOnline?: boolean;
  password?: string;
  recentlyViewedIds?: string[];
  pointsHistory?: RewardPointLog[];
}

export interface SitePresence {
  id: string; // sessionId
  sessionId: string;
  userId?: string;
  displayName: string;
  userType: "guest" | "customer" | "admin";
  currentPage: string;
  lastAction: string;
  deviceLabel?: string;
  isOnline: boolean;
  openedAt: string;
  updatedAt: string;
}

export interface RewardPointLog {
  id: string;
  type: "earn" | "redeem" | "adjust";
  points: number;
  description: string;
  createdAt: string;
}

export interface Address {
  id: string;
  label: string; // e.g. "Home", "Office"
  recipientName: string;
  phone: string;
  fullAddress: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
}

export type CategorySlug =
  | "espresso"
  | "latte"
  | "cappuccino"
  | "americano"
  | "mocha"
  | "cold-brew"
  | "manual-brew"
  | "beans"
  | "drip-bag"
  | "tea"
  | "snack"
  | "dessert"
  | "equipment"
  | "merchandise";

export interface Category {
  id: string;
  name: string;
  slug: CategorySlug;
  iconName: string;
  description: string;
  imageUrl: string;
  itemCount: number;
}

export interface ProductCustomization {
  sugarLevel?: "0% (No Sugar)" | "25% (Less)" | "50% (Normal)" | "100% (Extra)";
  iceLevel?: "No Ice" | "Less Ice" | "Normal Ice" | "Extra Ice";
  milkType?: "Whole Milk" | "Oat Milk (+Rp 8.000)" | "Almond Milk (+Rp 10.000)" | "Soy Milk (+Rp 8.000)";
  extraShots?: number; // 0, 1, 2
  grindSize?: "Whole Bean" | "Coarse (French Press)" | "Medium (Drip/V60)" | "Fine (Espresso)";
  size?: "Regular (12oz)" | "Large (16oz)" | "250g" | "500g" | "1Kg";
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categorySlug: CategorySlug;
  brand: string;
  price: number;
  discountPrice?: number;
  stock: number;
  sku: string;
  barcode: string;
  weightGrams: number;
  description: string;
  ingredients?: string[];
  origin?: string; // e.g. "Toraja Kalosi", "Gayo Highland", "Ethiopia Yirgacheffe"
  roastingLevel?: "Light" | "Medium" | "Medium Dark" | "Dark";
  tasteNotes?: string[]; // e.g. ["Floral", "Jasmine", "Citrus", "Dark Chocolate"]
  processingMethod?: "Washed" | "Natural" | "Honey" | "Honey Process" | "Anaerobic" | "Anaerobic Natural (Wine)";
  grindSizeOptionAvailable?: boolean;
  expirationDate?: string;
  thumbnail: string;
  gallery: string[];
  videoUrl?: string;
  rating: number;
  reviewCount: number;
  totalSold: number;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  isFlashSale?: boolean;
  flashSalePrice?: number;
  isActive: boolean;
}

export interface CartItem {
  id: string; // unique item id in cart
  productId: string;
  product: Product;
  quantity: number;
  customization: ProductCustomization;
  selectedPrice: number;
}

export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Packed"
  | "Shipped"
  | "Delivered"
  | "Completed"
  | "Cancelled"
  | "Refunded";

export interface OrderStatusTimeline {
  status: OrderStatus;
  time: string;
  description: string;
  completed: boolean;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. CV-20260729-001
  createdAt: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Address;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  paymentMethod: "Cash" | "Bank Transfer" | "QRIS" | "GoPay" | "OVO" | "ShopeePay" | "Credit Card" | "COD";
  paymentProofUrl?: string;
  paymentStatus: "Pending" | "Paid" | "Expired" | "Cancelled" | "Refunded";
  orderStatus: OrderStatus;
  timeline: OrderStatusTimeline[];
  courier: string; // e.g. "CoffeeVerse Instant Express", "JNE YES"
  trackingNumber: string;
  notes?: string;
  pointsEarned: number;
  pointsUsed?: number;
  pointsDiscountAmount?: number;
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
  photos?: string[];
  helpfulVotes: number;
  adminReply?: {
    repliedAt: string;
    comment: string;
    authorName?: string;
  };
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number; // e.g. 20 for 20%, or 15000 for Rp 15.000
  minPurchase: number;
  maxDiscount?: number;
  expirationDate: string;
  usageCount: number;
  usageLimit: number;
  isActive: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "order" | "promo" | "system" | "reward";
  createdAt: string;
  isRead: boolean;
  linkUrl?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  author: string;
  authorRole: string;
  authorAvatar: string;
  publishedAt: string;
  summary: string;
  content: string;
  coverImage: string;
  readTimeMinutes: number;
  likes: number;
  views: number;
  tags: string[];
  status?: "Draft" | "Published" | "Hidden";
  isPinned?: boolean;
  isFeaturedGuide?: boolean;
  galleryImages?: string[];
  videoUrl?: string;
  seoMetaTitle?: string;
  seoMetaDescription?: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
  lat: number;
  lng: number;
  mapEmbedUrl: string;
  distanceKm?: number;
  isDriveThru: boolean;
  hasSeating: boolean;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  ipAddress: string;
  status: "Success" | "Warning" | "Error";
}

export interface InventoryItem {
  id: string;
  productName: string;
  sku: string;
  category: string;
  currentStock: number;
  minStockAlert: number;
  supplierName: string;
  lastRestocked: string;
  unitCost: number;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source?: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  order: number;
  status: "Draft" | "Published" | "Hidden";
  createdAt: string;
  updatedAt: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
}

export interface CmsStore {
  id: string;
  name: string;
  photo: string;
  banner: string;
  address: string;
  city: string;
  province: string;
  mapEmbedUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  description: string;
  isDriveThru: boolean;
  hasSeating: boolean;
  status: "Draft" | "Published" | "Hidden";
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  ogImage?: string;
  distanceKm?: number;
}

export interface OurStoryEvent {
  id: string;
  year: number;
  title: string;
  subtitle: string;
  content: string;
  photo: string;
  videoUrl?: string;
  status: "Draft" | "Published" | "Hidden";
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  ogImage?: string;
}

export interface CmsAuditLog {
  id: string;
  timestamp: string;
  adminEmail: string;
  action: string;
  details: string;
}

