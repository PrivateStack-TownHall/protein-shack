# Getting Started (Setup & Menjalankan Lokal)

Panduan instalasi dan konfigurasi awal **Protein Shack** di lingkungan lokal.

---

## 1. Prasyarat

- **Node.js** & **npm** (direkomendasikan Node.js v20+ / teruji pada v24.18.1 & npm 12.0.2).
- **PostgreSQL** berjalan secara lokal (atau koneksi PostgreSQL cloud seperti Supabase/Neon).
- **`psql` CLI** tersedia di `PATH` sistem agar script `npm run db:create` dapat membuat database otomatis.

---

## 2. Setup Cepat vs Bertahap

### Setup Cepat (Satu Perintah)

```bash
npm run setup
```

Perintah ini akan menjalankan secara berurutan:
1. `npm run install:all` — install dependencies `applications/api` dan `applications/web`.
2. `npm run setup:env` — menyalin `.env.example` ke `applications/api/.env` dan `applications/web/.env.local` **hanya jika file tujuan belum ada**.
3. `npm run db:setup` — membuat database (`db:create`), generate Prisma Client (`db:generate`), menjalankan migrasi (`db:migrate`), dan mengisi data awal (`db:seed`).

### Setup Bertahap

```bash
# 1. Install dependencies backend & frontend
npm run install:all

# 2. Buat file .env dari template .env.example
npm run setup:env

# 3. Sesuaikan konfigurasi di applications/api/.env dan applications/web/.env.local

# 4. Inisialisasi database PostgreSQL + migrasi + seed
npm run db:setup
```

---

## 3. Variabel Environment Penting

Template lengkap dapat dilihat di `applications/api/.env.example` dan `applications/web/.env.example`.

| File | Variabel | Fungsi |
| :--- | :--- | :--- |
| `applications/api/.env` | `PORT` | Port server Express API (default `5000`). |
| `applications/api/.env` | `DATABASE_URL` | Connection string PostgreSQL (lokal, Supabase pooler, atau Neon). |
| `applications/api/.env` | `JWT_SECRET`, `JWT_EXPIRES_IN` | Secret penandatanganan JWT & durasi sesi (default `7d`). |
| `applications/api/.env` | `CLIENT_URL` | Origin frontend yang diizinkan CORS (default `http://localhost:3000`). |
| `applications/api/.env` | `MIDTRANS_*`, `XENDIT_*` | Kredensial payment gateway & token verifikasi webhook. |
| `applications/api/.env` | `RESEND_API_KEY`, `EMAIL_FROM` | Konfigurasi email transaksional Resend. |
| `applications/web/.env.local` | `DATABASE_URL` | Connection string database untuk Route Handlers Next.js. |
| `applications/web/.env.local` | `NEXT_PUBLIC_API_URL` | URL backend Express API (default `http://localhost:5000/api`). |
| `applications/web/.env.local` | `NEXT_PUBLIC_APP_URL` | URL aplikasi web Next.js (default `http://localhost:3000`). |
| `applications/web/.env.local` | `EXTERNAL_ARTICLES_*`, `BLOG_API_URL` | Konfigurasi API artikel eksternal & cache ISR (`3600` detik). |

---

## 4. Menjalankan Server Development

Buka dua terminal terpisah dari root repositori:

```bash
# Terminal 1: Backend Express API (Port 5000)
npm run dev:backend

# Terminal 2: Frontend Next.js App Router (Port 3000)
npm run dev:frontend
```

Endpoint utama setelah server berjalan:
- **Storefront & CMS:** `http://localhost:3000`
- **Backend Health Check:** `http://localhost:5000/api/health`
- **Swagger API Docs:** `http://localhost:5000/api/docs`

---

## 5. Akun Uji Coba RBAC (Hasil Seeder)

Data akun awal didefinisikan di `applications/api/prisma/seed.js`:

| Role | Email | Password | Akses |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@prosha.com` | `Admin123!` | Backoffice `/admin/*`, analitik, produk, order, voucher |
| **ADMIN** | `protena@prosha.com` | `Admin123!` | Backoffice `/admin/*` |
| **MEMBER** | `alan.chan@prosha.com` | `Member123!` | Portal `/member/*`, riwayat order, multi-address book |
| **MEMBER** | `charlotte.davies@prosha.com` | `Member123!` | Portal `/member/*` |
| **MEMBER** | `brandon.leung@prosha.com` | `Member123!` | Portal `/member/*` |

> **Catatan:** Lihat panduan berikutnya di [Scripts & Database](./scripts-and-database.md) atau [Testing Guide](./testing.md) untuk pengujian otomatis.
