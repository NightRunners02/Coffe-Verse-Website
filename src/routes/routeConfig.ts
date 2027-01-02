export type AppRouteView =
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

export const VIEW_TO_PATH: Record<AppRouteView, string> = {
  home: "/",
  menu: "/menu",
  "product-detail": "/menu",
  cart: "/cart",
  checkout: "/checkout",
  "order-tracking": "/order-tracking",
  "user-dashboard": "/customer/orders",
  "admin-dashboard": "/admin/dashboard",
  "user-login": "/login",
  "admin-login": "/admin-login",
  blog: "/blog",
  locations: "/locations",
  ratings: "/ratings",
  "ai-barista": "/ai-barista",
  wishlist: "/wishlist",
  "auth-modal": "/login",
};

const PATH_TO_VIEW_MAP: Record<string, AppRouteView> = {
  "/": "home",
  "/home": "home",
  "/menu": "menu",
  "/cart": "cart",
  "/checkout": "checkout",
  "/orders": "order-tracking",
  "/order-tracking": "order-tracking",
  "/user-dashboard": "user-dashboard",
  "/customer": "user-dashboard",
  "/admin-dashboard": "admin-dashboard",
  "/admin": "admin-dashboard",
  "/login": "user-login",
  "/user-login": "user-login",
  "/admin-login": "admin-login",
  "/blog": "blog",
  "/locations": "locations",
  "/ratings": "ratings",
  "/ai-barista": "ai-barista",
  "/wishlist": "wishlist",
};

export function resolveViewFromPath(pathname: string): AppRouteView | null {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (PATH_TO_VIEW_MAP[normalized]) return PATH_TO_VIEW_MAP[normalized];
  if (normalized.startsWith("/menu/")) return "product-detail";
  if (normalized.startsWith("/blog/")) return "blog";
  if (normalized.startsWith("/customer/")) return "user-dashboard";
  if (normalized.startsWith("/admin/")) return "admin-dashboard";
  return null;
}
