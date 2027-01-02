# Coffee Verse — Specialty Coffee E-Commerce & Roastery Platform

Platform website kopi spesialti berbasis **React + TypeScript + Vite + Tailwind CSS + Firebase Firestore + React Router DOM**, lengkap dengan asisten **AI Barista** streaming real-time, sistem **Rating & Ulasan Publik**, dashboard pelanggan, dan **Admin Console** modular dengan nested routing.

---

## Daftar Isi

- [1. Tentang Coffee Verse](#1-tentang-coffee-verse)
- [2. Fitur Utama](#2-fitur-utama)
- [3. Routing Website Publik](#3-routing-website-publik)
- [4. Routing Dashboard Pelanggan](#4-routing-dashboard-pelanggan)
- [5. Routing Admin Dashboard](#5-routing-admin-dashboard)
- [6. Struktur Folder Project](#6-struktur-folder-project)
- [7. Teknologi yang Digunakan](#7-teknologi-yang-digunakan)
- [8. Cara Instalasi & Menjalankan Secara Lokal](#8-cara-instalasi--menjalankan-secara-lokal)
- [9. Environment Variables](#9-environment-variables)
- [10. Konfigurasi Database & Security Rules](#10-konfigurasi-database--security-rules)
- [11. Panduan Deployment Vercel](#11-panduan-deployment-vercel)
- [12. Daftar Pustaka](#12-daftar-pustaka)

---

## 1. Tentang Coffee Verse

**Coffee Verse** adalah aplikasi web e-commerce dan manajemen roastery kopi spesialti yang dirancang dengan arsitektur modular per halaman, pemisahan layout (`PublicLayout`, `CustomerLayout`, `AdminLayout`), proteksi rute berbasis peran (`ProtectedRoute`), dan integrasi data real-time melalui Firebase Firestore.

## 2. Fitur Utama

- **Katalog & Detail Produk Dinamis (`/menu/:slug`)**: Kustomisasi gula, es, susu, dan tingkat gilingan biji kopi.
- **Jurnal & Panduan Seduh Dinamis (`/blog/:slug`)**: Artikel dengan kategori, tag, galeri foto, video panduan, tombol salin tautan, dan artikel terkait.
- **AI Barista Real-Time Streaming (`/ai-barista`)**: Rekomendasi kopi berbasis katalog *in-stock* real-time menggunakan SSE streaming (`api/ai-barista.ts`), quick reply dinamis, dan mode "Bantu Pilih".
- **Rating & Ulasan Publik Tanpa Login (`/ratings`)**: Pengunjung dapat memberi rating bintang, menulis komentar, menekan tombol helpful, dan admin dapat membalas ulasan.
- **Keranjang, Checkout & Lacak Pesanan**: Sinkronisasi keranjang, kalkulasi kupon/poin loyalitas, cetak invoice, dan pelacakan status pengiriman.
- **Admin Console Modular (`/admin/*`)**: Manajemen pengguna, produk (create/edit halaman mandiri), pesanan (detail halaman mandiri), inventaris, promo, newsletter, ulasan, CMS konten, log audit, dan pengaturan toko.

## 3. Routing Website Publik

| Path | Halaman | Deskripsi |
| --- | --- | --- |
| `/` | `HomePage` | Halaman utama & highlight produk |
| `/menu` | `MenuPage` | Katalog lengkap menu & biji kopi |
| `/menu/:slug` | `ProductDetailPage` | Detail produk dinamis berdasarkan slug/ID (fallback 404 jika tidak ditemukan) |
| `/blog` | `BlogPage` | Daftar artikel jurnal & panduan seduh |
| `/blog/:slug` | `BlogDetailPage` | Detail artikel dinamis berdasarkan slug/ID (fallback 404 jika tidak ditemukan) |
| `/ratings` | `RatingsPage` | Papan rating & ulasan publik |
| `/ai-barista` | `AiBaristaPage` | Asisten virtual Coffee Verse AI Barista |
| `/locations` | `LocationsPage` | Lokasi outlet & roastery |
| `/wishlist` | `WishlistPage` | Daftar produk favorit |
| `/cart` | `CartPage` | Keranjang belanja |
| `/checkout` | `CheckoutPage` | Proses pembayaran & pengiriman |
| `/order-tracking` | `OrderTrackingPage` | Pelacakan status pesanan |
| `/login` | `LoginPage` | Halaman masuk/daftar pelanggan |
| `/admin-login` | `AdminLoginPage` | Halaman login khusus administrator |
| `*` | `NotFoundPage` | Halaman 404 untuk URL tidak dikenal |

## 4. Routing Dashboard Pelanggan

Seluruh rute `/customer/*` dilindungi oleh `ProtectedRoute` dan menggunakan `CustomerLayout`:

| Path | Halaman | Deskripsi |
| --- | --- | --- |
| `/customer` | Redirect | Otomatis diarahkan ke `/customer/orders` |
| `/customer/orders` | `CustomerOrdersPage` | Riwayat pesanan & invoice |
| `/customer/rewards` | `CustomerRewardsPage` | Poin loyalitas & penukaran kupon |
| `/customer/wishlist` | `CustomerWishlistPage` | Produk favorit tersimpan |
| `/customer/addresses` | `CustomerAddressesPage` | Daftar alamat pengiriman |
| `/customer/profile` | `CustomerProfilePage` | Pengaturan profil akun |
| `/customer/security` | `CustomerSecurityPage` | Pengaturan keamanan & kata sandi |

## 5. Routing Admin Dashboard

Seluruh rute `/admin/*` dilindungi oleh `ProtectedRoute` (`allowedRoles={["admin"]}`) dan menggunakan `AdminLayout`:

| Path | Halaman | Deskripsi |
| --- | --- | --- |
| `/admin` | Redirect | Otomatis diarahkan ke `/admin/dashboard` |
| `/admin/dashboard` | `AdminDashboardPage` | Ringkasan analitik & aktivitas real-time |
| `/admin/users` | `AdminUsersPage` | Manajemen pengguna & status online |
| `/admin/products` | `ProductListPage` | Daftar katalog produk |
| `/admin/products/create` | `ProductCreatePage` | Formulir tambah produk baru |
| `/admin/products/:id/edit` | `ProductEditPage` | Formulir ubah produk berdasarkan ID/slug |
| `/admin/orders` | `AdminOrdersPage` | Daftar & filter seluruh pesanan |
| `/admin/orders/:id` | `AdminOrderDetailPage` | Detail pesanan, ubah status, & cetak struk |
| `/admin/reviews` | `AdminReviewsPage` | Moderasi & balasan admin untuk ulasan publik |
| `/admin/inventory` | `AdminInventoryPage` | Monitoring stok menipis & inventaris |
| `/admin/promotions` | `AdminPromotionsPage` | Manajemen voucher & promo |
| `/admin/subscribers` | `AdminSubscribersPage` | Daftar pelanggan newsletter |
| `/admin/cms-blog` | `AdminBlogListPage` | Daftar artikel blog |
| `/admin/blog/create` | `AdminBlogCreatePage` | Formulir tulis artikel baru |
| `/admin/blog/:id/edit` | `AdminBlogEditPage` | Formulir ubah artikel berdasarkan ID/slug |
| `/admin/cms-brew-guide` | `AdminBrewGuidePage` | CMS panduan seduh |
| `/admin/cms-faq` | `AdminFaqPage` | CMS pertanyaan umum (FAQ) |
| `/admin/cms-store` | `AdminStorePage` | CMS outlet & roastery |
| `/admin/cms-story` | `AdminStoryPage` | CMS linimasa perjalanan Coffee Verse |
| `/admin/logs` | `AdminLogsPage` | Log aktivitas & audit CMS |
| `/admin/settings` | `AdminSettingsPage` | Pengaturan profil admin & toko |

## 6. Struktur Folder Project

```text
coffee-verse/
├── api/
│   └── ai-barista.ts                 # Serverless SSE endpoint AI Barista (self-contained)
├── src/
│   ├── assets/                       # Gambar & aset lokal
│   ├── components/
│   │   ├── common/                   # ErrorBoundary, SkeletonLoaders
│   │   ├── layout/                   # Header, Footer
│   │   └── shared/                   # ProductCard, InvoiceModal
│   ├── context/
│   │   └── AppContext.tsx            # State global, cart, auth & Firestore listeners
│   ├── data/                         # Data seed awal
│   ├── features/                     # Modul fitur inti (home, menu, ratings, ai-barista, dll.)
│   ├── layouts/
│   │   ├── PublicLayout.tsx
│   │   ├── CustomerLayout.tsx
│   │   ├── AdminLayout.tsx
│   │   └── index.ts
│   ├── lib/
│   │   └── firebase.ts               # Inisialisasi Firebase SDK
│   ├── pages/
│   │   ├── public/                   # home, menu, blog, ratings, ai-barista, locations, wishlist, cart, orders, auth, not-found
│   │   ├── customer/                 # orders, rewards, wishlist, addresses, profile, security
│   │   └── admin/                    # dashboard, users, products, orders, reviews, inventory, promotions, subscribers, cms-*, logs, settings
│   ├── routes/
│   │   ├── ProtectedRoute.tsx        # Role-based route guard
│   │   ├── routeConfig.ts            # Pemetaan VIEW_TO_PATH & resolveViewFromPath
│   │   ├── publicRoutes.tsx
│   │   ├── customerRoutes.tsx
│   │   ├── adminRoutes.tsx
│   │   └── index.tsx                 # AppRouter + RouterBridge
│   ├── services/
│   │   ├── firestoreService.ts       # Engine utama Firebase Firestore
│   │   ├── products/productService.ts
│   │   ├── orders/orderService.ts
│   │   ├── blog/blogService.ts
│   │   ├── users/userService.ts
│   │   ├── reviews/reviewService.ts
│   │   ├── analytics/analyticsService.ts
│   │   └── index.ts
│   ├── types/                        # Definisi TypeScript global
│   ├── utils/                        # Utilitas format waktu & helper
│   ├── App.tsx                       # Entry root ramping (ErrorBoundary + AppProvider + AppRouter)
│   └── main.tsx
├── firebase-blueprint.json
├── firestore.rules
├── server.ts                         # Express dev/production server dengan SSE proxy
├── vercel.json                       # Konfigurasi rewrite & header keamanan Vercel
└── README.md
```

## 7. Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion, Lucide React
- **Routing**: React Router DOM 7 (Nested Routes, Dynamic Slugs, Role Guards)
- **Backend & AI**: Node.js, Express, Vercel Serverless Functions, Gemini API (`@google/genai`)
- **Database & Auth**: Firebase Firestore & Firebase Authentication
- **Validasi Rules**: ESLint dengan `@firebase/eslint-plugin-security-rules`

## 8. Cara Instalasi & Menjalankan Secara Lokal

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan pemeriksaan TypeScript & build produksi
npm run lint
npm run build

# 3. Jalankan server pengembangan (port 3000)
npm run dev
```

## 9. Environment Variables

Salin `.env.example` menjadi `.env` (jangan pernah meng-commit kunci rahasia ke repositori):

| Variabel | Keterangan |
| --- | --- |
| `GEMINI_API_KEY` | Kunci API Gemini untuk endpoint server `/api/ai-barista` |

## 10. Konfigurasi Database & Security Rules

- Aturan akses koleksi berada di `firestore.rules` dan skema ringkas terdokumentasi pada `firebase-blueprint.json`.
- Ulasan publik mendukung pengiriman tanpa login (`userId == 'guest'`), upvote publik, serta balasan/moderasi khusus admin.
- Validasi sintaks & keamanan rules:

```bash
npx eslint firestore.rules
```

## 11. Panduan Deployment Vercel

1. Hubungkan repositori ke proyek Vercel.
2. Pastikan variabel lingkungan `GEMINI_API_KEY` telah ditambahkan di **Project Settings → Environment Variables**.
3. `vercel.json` secara otomatis mengarahkan seluruh nested route SPA (`/menu/:slug`, `/blog/:slug`, `/customer/*`, `/admin/*`, dll.) ke `/index.html`, sambil mempertahankan proxy `/__/auth/*`, endpoint `/api/*`, dan cache `/assets/*`.

## 12. Daftar Pustaka

- [React Official Documentation](https://react.dev/)
- [React Router v7 Documentation](https://reactrouter.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vite.dev/guide/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Firebase Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Authentication Documentation](https://firebase.google.com/docs/auth)
- [Firebase Security Rules Reference](https://firebase.google.com/docs/rules)
- [Google Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [Vercel Configuration (`vercel.json`) Reference](https://vercel.com/docs/projects/project-configuration)
- [Lucide Icons Documentation](https://lucide.dev/guide/packages/lucide-react)
- [Motion for React Documentation](https://motion.dev/docs/react-quick-start)
