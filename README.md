# ☕ CoffeeVerse - Premium Full-Stack Coffee Experience & CMS Admin Dashboard

<div align="left">

[![React Version](https://img.shields.io/badge/react-v18.x-61DAFB.svg?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/typescript-v5.x-3178C6.svg?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/vite-v5.x-646CFF.svg?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/tailwindcss-v4.x-06B6D4.svg?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg?style=flat-square)](https://github.com/)

</div>

Selamat datang di **CoffeeVerse**, platform aplikasi web premium yang dirancang khusus untuk merek kopi modern, pecinta kopi (*coffee enthusiasts*), serta administrator outlet. CoffeeVerse menggabungkan pengalaman e-commerce yang intuitif, pencarian lokasi outlet (*Store Locator*), penjelajahan sejarah perjalanan brand (*Our Story*), pusat bantuan interaktif (*FAQ System*), serta **Panel Admin & CMS Control Center** tingkat lanjut yang mendukung operasi CRUD secara *real-time*.

---

## 🎨 Visual Identity & Konsep Desain

CoffeeVerse dirancang menggunakan prinsip **Aesthetic Sophistication**:
- **Palet Warna Hangat & Premium**: Mengombinasikan warna netral hangat (*warm amber, rich zinc, and soft cream*) yang merepresentasikan biji kopi berkualitas tinggi dan suasana kafe yang nyaman.
- **Tipografi Presisi**: Mengutamakan readability tinggi dengan kontras visual matematis untuk performa membaca yang optimal di perangkat mobile maupun desktop.
- **Transisi Mulus**: Menggunakan animasi mikro interaktif pada tombol, kartu produk, dan dialog modal untuk memberikan respon taktil yang memuaskan bagi pengguna.

---

## 🚀 Fitur Utama Sistem

### 1. Panel Admin & CMS (Content Management System)
Sistem administrasi lengkap yang memudahkan tim internal untuk memperbarui konten aplikasi tanpa menyentuh baris kode:
* **Dashboard Finansial & Operasional**: Ringkasan performa penjualan, total pengguna aktif, tren transaksi, dan bagan statistik interaktif.
* **Manajemen Jurnal & Blog CMS**: Mengelola artikel umum, cerita origin, edukasi roasting, dan promosi. Dilengkapi dengan fitur Live Preview interaktif, Pinned status (pin di halaman utama), edit tag, dan status publikasi (*Draft, Published*).
* **Manajemen Panduan Seduh Kopi CMS**: Mengelola resep emas seduh manual (V60, Aeropress, dsb.), estimasi baca, sematan video YouTube, galeri foto, serta tombol penanda khusus *Featured Guide*.
* **Manajemen FAQ CMS**: Mengelola pertanyaan umum dengan klasifikasi kategori, pengaturan prioritas urutan tampil, status publikasi (*Draft, Published, Hidden*), serta dukungan optimasi SEO (Meta Title, Meta Description, Keywords).
* **Manajemen Store & Roastery CMS**: Mengelola cabang outlet, alamat lengkap, kota, provinsi, jam operasional, tautan Google Maps Embed, kontak (WhatsApp, Telepon, Email), fasilitas (Drive-Thru, In-Store Seating), dan foto outlet.
* **Manajemen Sejarah Brand (Our Story CMS)**: Mengelola lini masa sejarah perkembangan brand per tahun (*milestone milestones*), lengkap dengan foto ilustrasi, tautan video, sub-judul, dan cerita menarik.
* **Manajemen Produk & Kupon**: Menambah, mengedit, dan menonaktifkan katalog produk kopi atau *merchandise* serta kupon diskon aktif.
* **Log Audit Keamanan (CMS Audit Logs)**: Pencatatan otomatis setiap aktivitas perubahan data oleh Admin untuk transparansi operasional.

### 2. Fitur Pengguna Akhir (Customer Experience)
* **Jurnal Kopi & Panduan Seduh Interaktif**: Penjelajahan artikel dan teknik menyeduh manual dengan sistem pencarian instan dan filter kategori yang halus.
* **Halaman Baca Artikel Terperinci ("Baca Selengkapnya")**: Pengalaman membaca artikel tingkat lanjut yang menampilkan:
  - Meta info lengkap (kategori, estimasi waktu baca, tanggal rilis, profil & peran penulis).
  - Integrasi video panduan seduh (sematan pemutar video YouTube).
  - Galeri dokumentasi foto proses penyeduhan yang reaktif.
  - Fitur salin tautan artikel (*Copy Link*) dan fitur *Native Share API* untuk kemudahan berbagi di media sosial.
  - Rekomendasi otomatis "Artikel Terkait" (*Related Articles*) berdasarkan kesamaan kategori atau tag di bagian bawah halaman.
* **Interactive Menu & Checkout**: Penjelajahan katalog kopi premium berdasarkan kategori (*Espresso, Manual Brew, Non-Coffee, Beans*) dengan kalkulasi keranjang belanja otomatis.
* **Our Story Timeline**: Eksplorasi sejarah brand interaktif dari tahun ke tahun dengan efek visual timeline yang elegan.
* **Store & Roastery Locator**: Pencari kafe terdekat berdasarkan kota dengan fitur filter fasilitas (*Drive-Thru*, tempat duduk) dan navigasi Google Maps.
* **Customer Support FAQ**: Accordion interaktif yang membagi pertanyaan umum berdasarkan kategori demi kemudahan akses informasi bantuan.

---

## ⚙️ Detail Pembaruan Sistem CRUD CMS (Terbaru)

Kami telah melakukan rekonstruksi menyeluruh pada modul **Blog & Panduan Seduh CMS**, **FAQ CMS**, **Store & Roastery CMS**, dan **Our Story CMS** untuk memastikan keandalan tingkat tinggi:

1. **Tombol CRUD Berfungsi Penuh**:
   - Tombol **➕ Add**, **✏️ Edit**, **🗑 Delete**, **💾 Save**, dan **❌ Cancel** kini terintegrasi secara langsung ke *State Engine* utama aplikasi.
   - Pintu masuk form dibuat seragam menggunakan modal dialog modern beresolusi tinggi dengan efek *backdrop blur* yang elegan.
   - Ditambahkan tombol **👁 Live Preview** di panel admin agar pengelola dapat meninjau format visual artikel persis seperti yang akan dilihat oleh pembaca sebelum diterbitkan.

2. **Validasi Formulir yang Kuat**:
   - Seluruh kolom input wajib (*required fields*) divalidasi sebelum dikirim ke database.
   - Sistem akan mencegah pengiriman jika mendeteksi adanya data duplikat (misalnya: judul artikel kosong atau tidak valid, pertanyaan FAQ yang sama persis) untuk menjaga integritas data.
   - Pesan galat (*error alert*) ditampilkan secara instan melalui sistem notifikasi toast kustom jika ada input yang tidak valid.

3. **Konfirmasi Penghapusan Modern (Safety First)**:
   - Menekan tombol **Delete** tidak akan langsung menghapus data secara tidak sengaja.
   - Menampilkan dialog konfirmasi modern dengan ikon peringatan (*AlertTriangle*), penjelasan dampak tindakan, serta tombol aksi yang jelas (**Cancel** / **Delete**).
   - Setelah konfirmasi sukses, sistem menampilkan notifikasi: `"Article deleted successfully."` atau `"Item deleted successfully."`

4. **Sinkronisasi Real-Time**:
   - Perubahan data (Tambah, Edit, Hapus) langsung disebarkan ke komponen visual lainnya (seperti halaman publik bagi User dan grafik analitik pada Dashboard) tanpa perlu melakukan *refresh* atau memuat ulang halaman browser.

---

## 🛠️ Spesifikasi Teknologi

- **Library Inti**: React 18 & TypeScript (Type-Safe secara menyeluruh)
- **Bundler & Tooling**: Vite (Performa build super cepat)
- **Styling**: Tailwind CSS (Utility-first, responsive grid, serta dukungan mode gelap/terang)
- **Ikonografi**: Lucide React
- **Animasi**: Framer Motion / Motion untuk transisi panel dan efek ripple
- **Manajemen State**: React Context API yang terpusat dan reaktif

---

## 💻 Panduan Pengembangan & Penggunaan Lokal

### Prasyarat
Pastikan Anda sudah menginstal Node.js (versi 16 atau yang lebih baru) di komputer Anda.

### 1. Instalasi Dependensi
Jalankan perintah berikut di direktori root proyek untuk mengunduh semua pustaka yang diperlukan:
```bash
npm install
```

### 2. Menjalankan Server Pengembangan
Untuk meluncurkan server lokal dengan fitur pembaruan instan, jalankan:
```bash
npm run dev
```
Aplikasi akan dapat diakses secara default di alamat [http://localhost:3000](http://localhost:3000).

### 3. Pemeriksaan Kualitas Kode (Linting)
Guna memastikan konsistensi dan kepatuhan terhadap aturan penulisan TypeScript, jalankan linter:
```bash
npm run lint
```

### 4. Kompilasi Aplikasi (Build)
Untuk memaketkan seluruh aplikasi ke dalam folder `dist/` yang siap dideploy ke lingkungan produksi:
```bash
npm run build
```

---

## 📂 Struktur Folder Proyek

```text
├── src/
│   ├── components/       # Komponen UI modular (Buttons, Loaders, dsb.)
│   ├── context/          # State Engine pusat (AppContext.tsx) untuk real-time data
│   ├── types/            # Definisi tipe data TypeScript (index.ts)
│   ├── views/            # Tampilan halaman utama (AdminDashboardView.tsx, dsb.)
│   ├── App.tsx           # Hub navigasi utama
│   ├── main.tsx          # Entrypoint aplikasi React
│   └── index.css         # Styling global Tailwind CSS
├── package.json          # Manajemen dependensi dan script npm
├── vite.config.ts        # Konfigurasi bundler Vite
└── tsconfig.json         # Konfigurasi kompiler TypeScript
```

---

## 📄 License

Sistem ini dilisensikan di bawah **Lisensi MIT** (*MIT License*).

```text
Copyright (c) 2026 CoffeeVerse Open Source Community

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## ☕ Kontribusi & Hubungi Kami
Aplikasi ini dikembangkan dengan dedikasi penuh terhadap kualitas detail dan kenyamanan admin dalam mengelola CoffeeVerse. Seluruh hak cipta desain dan kode dilindungi. Untuk pertanyaan atau saran pengembangan lebih lanjut, silakan hubungi tim pengembang CoffeeVerse di `support@coffeeverse.id`.
