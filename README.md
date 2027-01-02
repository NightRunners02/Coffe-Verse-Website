# CoffeeVerse Elite — Specialty Roastery, AI Barista & CMS Admin Dashboard

<div align="left">

[![React](https://img.shields.io/badge/React-19.x-61DAFB.svg?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6.svg?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF.svg?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1-06B6D4.svg?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-13.5-FFCA28.svg?style=flat-square&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000.svg?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

</div>

**CoffeeVerse Elite** adalah platform web kopi spesialti full-stack yang menggabungkan e-commerce single origin, asisten **AI Barista Sommelier**, sistem **Rating & Ulasan publik tanpa login** dengan balasan Admin real-time, pelacakan aktivitas real-time, cetak invoice, Reward Points, serta **Panel Admin & CMS Control Room** berbasis **Firebase Firestore** dan **Vercel Serverless API**.

---

## 📑 Daftar Isi

Klik salah satu tautan di bawah ini untuk langsung menuju bagian yang diinginkan:

1. [Konsep Visual & Desain](#konsep-visual--desain)
2. [Fitur Utama Sistem](#fitur-utama-sistem)
   - [Pengalaman Pelanggan & Pengunjung](#pengalaman-pelanggan--pengunjung)
   - [Panel Admin & CMS Real-Time](#panel-admin--cms-real-time)
3. [Struktur Folder Modular (Per Fitur / Sidebar)](#struktur-folder-modular-per-fitur--sidebar)
4. [Pemetaan Route di Vercel (`vercel.json`)](#pemetaan-route-di-vercel-verceljson)
5. [Spesifikasi Teknologi](#spesifikasi-teknologi)
6. [Panduan Pengembangan Lokal](#panduan-pengembangan-lokal)
7. [Panduan Deploy ke Vercel](#panduan-deploy-ke-vercel)
8. [Daftar Pustaka & Referensi (Dapus)](#daftar-pustaka--referensi-dapus)
9. [Lisensi & Kontak](#lisensi--kontak)

---

## Konsep Visual & Desain

- **Palet Hangat Editorial**: Kombinasi warna netral hangat (*warm cream, rich stone, dan amber roast*) dengan dukungan mode terang dan gelap penuh.
- **Tipografi Presisi**: Memadukan *Fraunces* (judul editorial), *Plus Jakarta Sans* (antarmuka & isi), dan *JetBrains Mono* (angka tabular, harga, dan skor rating).
- **Transisi Halus**: Animasi perpindahan halaman dan interaksi mikro ringan menggunakan Motion.

---

## Fitur Utama Sistem

### Pengalaman Pelanggan & Pengunjung

- **Beranda (`home`)**: Hero editorial, kategori pilihan, menu signature, highlight single origin, pratinjau rating komunitas, panduan seduh, lokasi flagship, dan FAQ interaktif.
- **Katalog Menu & Detail Produk (`menu`)**: Pencarian, filter kategori, kustomisasi gula/es/susu/gilingan, serta ulasan produk terintegrasi langsung.
- **Rating & Ulasan Tanpa Login (`ratings`)**: Semua pengunjung dapat memberikan rating bintang 1–5 dan komentar tanpa perlu login, lengkap dengan distribusi bintang, suara membantu, filter, dan balasan resmi Admin secara real-time.
- **AI Barista Sommelier (`ai-barista`)**: Rekomendasi kopi dan panduan seduh berbasis Gemini API melalui endpoint serverless `/api/ai-barista`.
- **Lokasi Outlet & Roastery (`locations`)**: Informasi outlet flagship, jam buka, kontak, fasilitas, dan tautan peta.
- **Blog & Panduan Seduh (`blog`)**: Artikel kopi, cerita origin, resep manual brew, dan rekomendasi bacaan terkait.
- **Wishlist / Favorit (`wishlist`)**: Menyimpan produk favorit pelanggan.
- **Keranjang & Checkout (`cart`)**: Kalkulasi harga otomatis, kupon diskon, penukaran Reward Points, dan pilihan metode pembayaran/kurir.
- **Lacak Pesanan & Cetak Invoice (`orders`)**: Status pengiriman bertahap dan tampilan invoice siap cetak.
- **Dashboard Pelanggan (`user-dashboard`)**: Edit informasi akun (tersimpan ke Firebase), riwayat pesanan, Reward Points, dan manajemen alamat.
- **Autentikasi Pelanggan & Admin (`auth`)**: Login Google/Firebase Auth untuk pelanggan dan portal masuk khusus admin.

### Panel Admin & CMS Real-Time

- **Overview & Aktivitas Terakhir Real-Time**: Pemantauan presensi pengunjung saat website dibuka dan navigasi antar halaman secara live.
- **Manajemen Rating & Ulasan**: Moderasi komentar pelanggan, balasan resmi Admin (*tambah/edit balasan*), dan hapus ulasan dengan konfirmasi inline.
- **Manajemen User, Produk, Pesanan, Inventaris & Kupon**: Pengelolaan penuh terhubung dengan Firebase Firestore.
- **CMS Dinamis**: Kelola FAQ, Blog, Panduan Seduh, Lokasi Outlet, dan Our Story beserta Audit Log.
- **Newsletter Subscribers**: Daftar email pelanggan yang mendaftar melalui footer website.

---

## Struktur Folder Modular (Per Fitur / Sidebar)

Setiap menu/sidebar kini memiliki foldernya sendiri di dalam `src/features/` agar kode rapi, mudah dicari, dan mudah dikembangkan:

```text
├── api/                          # Serverless Functions untuk Vercel (/api/*)
│   ├── ai-barista.ts             # Endpoint AI Barista (Gemini API)
│   └── health.ts                 # Health check endpoint
├── database/                     # Referensi skema SQL tambahan
├── src/
│   ├── features/                 # Modul halaman berdasarkan setiap sidebar/fitur
│   │   ├── home/                 # Beranda utama (HomeView.tsx, index.ts)
│   │   ├── menu/                 # Katalog & Detail Produk (MenuView.tsx, ProductDetailView.tsx, index.ts)
│   │   ├── ratings/              # Rating & Ulasan Tanpa Login + Balas Admin
│   │   │                         # (RatingBoardView.tsx, RatingSection.tsx, AdminRatingsPanel.tsx, ratingService.ts, index.ts)
│   │   ├── ai-barista/           # AI Barista Sommelier (AiBaristaView.tsx, index.ts)
│   │   ├── locations/            # Lokasi Outlet & Roastery (LocationsView.tsx, index.ts)
│   │   ├── blog/                 # Blog & Panduan Seduh (BlogView.tsx, index.ts)
│   │   ├── wishlist/             # Daftar Favorit (WishlistView.tsx, index.ts)
│   │   ├── cart/                 # Keranjang & Checkout (CartView.tsx, CheckoutView.tsx, index.ts)
│   │   ├── orders/               # Lacak Pesanan & Invoice (OrderTrackingView.tsx, index.ts)
│   │   ├── user-dashboard/       # Dashboard Pelanggan (UserDashboardView.tsx, index.ts)
│   │   ├── admin-dashboard/      # Admin Control Room & CMS (AdminDashboardView.tsx, index.ts)
│   │   └── auth/                 # Login User & Login Admin (UserLoginView.tsx, AdminLoginView.tsx, index.ts)
│   ├── components/               # Komponen UI bersama (Header, Footer, ProductCard, InvoiceModal, dll.)
│   ├── context/                  # State global & sinkronisasi real-time (AppContext.tsx)
│   ├── data/                     # Data awal / fallback lokal
│   ├── lib/                      # Konfigurasi Firebase SDK (firebase.ts)
│   ├── services/                 # Layanan Firestore utama (firestoreService.ts)
│   ├── types/                    # Definisi tipe TypeScript (index.ts)
│   ├── utils/                    # Utilitas format waktu & helper
│   ├── assets/                   # Aset gambar editorial
│   ├── App.tsx                   # Hub navigasi utama antar fitur
│   ├── main.tsx                  # Entry point React
│   └── index.css                 # Konfigurasi Tailwind CSS
├── firebase-blueprint.json       # Blueprint skema koleksi Firestore
├── firestore.rules               # Aturan keamanan Cloud Firestore
├── server.ts                     # Server lokal Express + Vite dev middleware
├── vercel.json                   # Konfigurasi build, header & rewrite SPA Vercel
├── vite.config.ts                # Konfigurasi bundler Vite
├── tsconfig.json                 # Konfigurasi TypeScript
└── package.json                  # Daftar dependensi & skrip npm
```

---

## Pemetaan Route di Vercel (`vercel.json`)

File [`vercel.json`](./vercel.json) sudah diperbarui dengan `cleanUrls: true` serta aturan `rewrites` untuk setiap fitur sidebar, autentikasi Firebase (`/__/auth/*`), dan perlindungan jalur API (`/api/*`):

| Folder Fitur | Route Vercel | Deskripsi |
| :--- | :--- | :--- |
| `src/features/home/` | `/`, `/home` | Beranda Utama |
| `src/features/menu/` | `/menu`, `/menu/*` | Katalog Menu & Detail Produk |
| `src/features/ratings/` | `/ratings` | Rating & Ulasan Publik + Balasan Admin |
| `src/features/ai-barista/` | `/ai-barista` | AI Barista Sommelier |
| `src/features/locations/` | `/locations` | Lokasi Outlet & Roastery |
| `src/features/blog/` | `/blog`, `/blog/*` | Blog & Panduan Seduh |
| `src/features/wishlist/` | `/wishlist` | Daftar Favorit / Wishlist |
| `src/features/cart/` | `/cart`, `/checkout` | Keranjang Belanja & Checkout |
| `src/features/orders/` | `/orders`, `/order-tracking` | Lacak Pesanan & Cetak Invoice |
| `src/features/user-dashboard/` | `/user-dashboard` | Dashboard Pelanggan |
| `src/features/admin-dashboard/` | `/admin-dashboard` | Panel Admin & CMS |
| `src/features/auth/` | `/user-login`, `/admin-login` | Portal Login Pelanggan & Admin |

---

## Spesifikasi Teknologi

- **Frontend**: React 19, TypeScript 5.8, Vite 6.2
- **Styling**: Tailwind CSS 4.1 (`@tailwindcss/vite`)
- **Animasi & Ikon**: Motion 12, Lucide React
- **Backend & Database**: Firebase Auth & Cloud Firestore 13.5, Express 4 (lokal), Vercel Serverless Functions (`/api/*`)
- **AI**: Google GenAI SDK (`@google/genai`) untuk fitur AI Barista

---

## Panduan Pengembangan Lokal

1. **Instalasi dependensi**
   ```bash
   npm install
   ```
2. **Atur environment variable** (salin dari `.env.example` dan isi `GEMINI_API_KEY` di `.env` lokal).
3. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Akses aplikasi di [http://localhost:3000](http://localhost:3000).
4. **Cek tipe TypeScript & lint**
   ```bash
   npm run lint
   ```
5. **Build produksi**
   ```bash
   npm run build
   ```

---

## Panduan Deploy ke Vercel

1. Hubungkan repositori proyek ini ke dashboard **Vercel**.
2. Pastikan konfigurasi build terbaca otomatis dari [`vercel.json`](./vercel.json) (`buildCommand: vite build`, `outputDirectory: dist`).
3. Tambahkan environment variable **`GEMINI_API_KEY`** di *Vercel Project Settings → Environment Variables* agar endpoint `/api/ai-barista` berjalan normal.
4. Deploy proyek. Semua route sidebar dan proxy `/__/auth/*` untuk Firebase Authentication akan otomatis aktif.

---

## Daftar Pustaka & Referensi (Dapus)

Seluruh tautan referensi berikut dapat langsung diklik untuk membuka dokumentasi resmi terkait teknologi yang digunakan di CoffeeVerse:

1. React Team. *React Official Documentation*. Diakses dari: [https://react.dev/](https://react.dev/)
2. Microsoft. *TypeScript Handbook & Documentation*. Diakses dari: [https://www.typescriptlang.org/docs/](https://www.typescriptlang.org/docs/)
3. Vite Team. *Vite — Next Generation Frontend Tooling*. Diakses dari: [https://vite.dev/guide/](https://vite.dev/guide/)
4. Tailwind Labs. *Tailwind CSS Documentation (v4)*. Diakses dari: [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
5. Google Firebase. *Cloud Firestore & Security Rules Documentation*. Diakses dari: [https://firebase.google.com/docs/firestore](https://firebase.google.com/docs/firestore)
6. Google Firebase. *Firebase Authentication Documentation*. Diakses dari: [https://firebase.google.com/docs/auth](https://firebase.google.com/docs/auth)
7. Google AI for Developers. *Gemini API & `@google/genai` SDK Documentation*. Diakses dari: [https://ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs)
8. Vercel Inc. *Vercel Project Configuration (`vercel.json`)*. Diakses dari: [https://vercel.com/docs/projects/project-configuration](https://vercel.com/docs/projects/project-configuration)
9. Vercel Inc. *Vercel Serverless Functions Documentation*. Diakses dari: [https://vercel.com/docs/functions](https://vercel.com/docs/functions)
10. Motion Division. *Motion for React Documentation*. Diakses dari: [https://motion.dev/docs/react](https://motion.dev/docs/react)
11. Lucide Contributors. *Lucide Icons Documentation*. Diakses dari: [https://lucide.dev/guide/](https://lucide.dev/guide/)

---

## Lisensi & Kontak

Proyek ini dilisensikan di bawah **Lisensi MIT**. Lihat [Open Source Initiative — MIT License](https://opensource.org/licenses/MIT).

Untuk pertanyaan, masukan, atau kolaborasi pengembangan **CoffeeVerse Elite**, silakan hubungi tim melalui `support@coffeeverse.id`.
