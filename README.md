# 🏋️ Protein Shack — Fuel Your Gains (Full-Stack Next.js E-Commerce)

**Positioning:** One-Stop Fitness & Sports Nutrition E-Commerce Store  
**Brand Tagline:** *Fuel Your Gains*  
**Visual Identity:** Rustic, warm, bold, and energetic (Dark Roast, Walnut, Toasted Copper, Vanilla Canvas)

Protein Shack adalah platform e-commerce produk jadi (*ready-made*) nutrisi olahraga dan perlengkapan fitness modern berbasis **Full-Stack Next.js 14 (App Router)**, **PostgreSQL + Prisma ORM**, **Midtrans/Xendit Payment Webhooks**, **Resend Transactional Email**, **Address Snapshotting**, dan **Audit Trail Live Stepper Tracking**.

---

## 📁 Struktur Pengelompokan Folder Proyek

```
Protein Shack/
├── applications/
│   ├── web/                           # Full-Stack Next.js 14 App Router, TypeScript Definitions, Tailwind
│   │   ├── src/app/
│   │   │   ├── cookies/, cart/, ...   # Public Storefront: Home, Catalog (/cookies), PDP, Cart, Checkout
│   │   │   ├── tracking/[token]/      # Live Interactive Stepper Timeline (Guest & Member without login)
│   │   │   ├── member/                # Member Portal, Order History, Multi-Address Book (/member/addresses)
│   │   │   ├── admin/                 # Admin CMS: Products, Stock, Order Status Management, Vouchers
│   │   │   └── api/
│   │   │       ├── webhooks/payment/  # Payment Gateway Webhook (Midtrans / Xendit auto-settlement)
│   │   │       ├── checkout/          # Core Checkout Engine with Address Snapshotting
│   │   │       ├── tracking/[token]/  # Live Order Tracking API
│   │   │       └── articles/          # External Blog API Fetcher with Next.js ISR (1 Hour Cache)
│   │   ├── src/services/              # Cart Engine, Payment Gateway Helper, Resend Email Service
│   │   ├── src/types/                 # Enterprise TypeScript Definitions (ecommerce.d.ts)
│   │   └── src/middleware.js          # Role-Based Route Guards for /admin/* and /member/*
│   │
│   ├── api/                           # Express.js REST API with Prisma ORM, PostgreSQL & Swagger (/api/docs)
│   │   └── prisma/
│   │       ├── create-db.js           # Automated PostgreSQL Database Creation Helper
│   │       ├── schema.prisma          # Relational Schema: 14 Core E-Commerce Models & 4 Enums
│   │       └── seed.js                # Database Seeder (Users, Addresses, Products, Nutrition, Vouchers)
│   │
│   ├── run-tests.js                   # Full-Stack Integration & E2E Test Suite
│   └── README.md                      # Dokumentasi Workspace Applications
│
├── prototype/                         # UI Prototype Statis Multi-Halaman (HTML, CSS, JS & Local Assets)
│   └── assets/                        # Logo Lokal & 47 Gambar Produk/Editorial
│
├── documentations/                    # Dokumentasi & Aset Resmi Brand
│   ├── brands/                        # Logo Resmi Protein Shack
│   ├── illustrations/                 # Aset Ilustrasi Brand
│   └── guides/                        # Panduan Setup, Database, Arsitektur, Prototype & Testing (.md)
│
├── .gitignore                         # Konfigurasi Git Ignore Workspace
├── package.json                       # Workspace Task Runner (protein-shack)
└── README.md                          # Dokumentasi Utama Proyek
```

---

## ⚡ Fitur Inti & Keunggulan Sistem

1. **Struktur Produk Jadi (*Ready-Made Goods*)**:
   - Produk suplemen, cookies, dan perlengkapan gym merupakan barang jadi yang langsung siap dipesan (tidak memilih gramatur/racikan).
   - Dilengkapi informasi nutrisi lengkap (Protein, Carbs, Fat, Kalori, Gula) dan spesifikasi saji (*Serving Size*).
2. **Logika Keranjang Standar & Ongkos Kirim**:
   - Keranjang belanja e-commerce langsung pada umumnya (tanpa opsi split shipment).
   - Ongkir standar flat Rp 15.000 dengan promo gratis ongkir otomatis untuk pesanan di atas Rp 200.000.
3. **Address Snapshotting (Keamanan Riwayat Alamat)**:
   - Data nama penerima, telepon, email, alamat lengkap jalan, kota, dan kode pos disalin dan dibekukan permanen pada tabel `Order` saat transaksi terjadi.
4. **Audit Trail & Live Stepper Tracking (`/tracking/[token]`)**:
   - Pembeli (Guest maupun Member) menerima `trackingToken` unik (contoh: `TRK-PS-89214-XYZ`) untuk memantau status pesanan secara live tanpa login:
     `Menunggu Bayar` ➔ `Terverifikasi` ➔ `Diproses` ➔ `Dikemas` ➔ `Dikirim` ➔ `Selesai`.
   - Perubahan status tercatat di tabel `OrderStatusLog`.
5. **Webhook Pembayaran Otomatis (Midtrans / Xendit)**:
   - Endpoint: `/api/webhooks/payment`
   - Verifikasi signature SHA-512, update status ke `PAYMENT_VERIFIED`, dan mencatat riwayat ke tabel `Transaction`.
6. **Multi-Address Book Member (`/member/addresses`)**:
   - Member dapat menyimpan banyak alamat pengiriman (Rumah, Kantor, Gym) dengan satu alamat default.
7. **External Blog API Fetcher dengan Next.js ISR**:
   - Endpoint `/api/articles` mengambil data artikel dari endpoint eksternal dengan revalidasi tiap 3600 detik dan fallback internal berkualitas tinggi.

---

## 🚀 Panduan Menjalankan Aplikasi

```bash
# 0. Setup Awal Lengkap (Install + Copy .env + Create DB + Migrate + Seed)
npm run setup

# 1. Jalankan Backend Express & Swagger Docs (Port 5000)
npm run dev:backend

# 2. Jalankan Full-Stack Next.js (Port 3000)
npm run dev:frontend

# 3. Reseed Database Kapan Saja
npm run db:seed

# 4. Jalankan Full-Stack Integration Test (saat kedua server aktif)
npm test
```

---

## 👥 Akun Uji Coba RBAC

| Role | Email | Password | Hak Akses & Fitur |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@prosha.com` / `protena@prosha.com` | `Admin123!` | Backoffice (`/admin/*`), CRUD Produk, Manajemen Resi, Diskon |
| **MEMBER** | `alan.chan@prosha.com` / `charlotte.davies@prosha.com` / `brandon.leung@prosha.com` | `Member123!` | Portal Member (`/member/*`), Multi-Address Book (`/member/addresses`), Riwayat Pesanan |
| **GUEST** | - | - | Belanja instan tanpa password, Live Order Tracking via `trackingToken` |
