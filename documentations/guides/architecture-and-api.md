# Architecture & API

Ringkasan arsitektur full-stack **Protein Shack**, pembagian layanan frontend/backend, daftar endpoint API, rute halaman, dan proteksi RBAC.

---

## 1. Gambaran Umum Stack

| Komponen | Lokasi | Teknologi Utama |
| :--- | :--- | :--- |
| **Backend API** | `applications/api` | Node.js (ESM), Express 4, Prisma 5 (`@prisma/client`), PostgreSQL, JWT, `bcryptjs`, `zod`, `multer`, Swagger (`swagger-jsdoc`, `swagger-ui-express`), `morgan`, `cors`. |
| **Frontend & Route Handlers** | `applications/web` | Next.js `14.2.21` (App Router), React 18, Tailwind CSS, Zustand, TanStack React Query & React Table, React Hook Form, Zod, Framer Motion, Axios, Lucide React. |

---

## 2. Endpoint Backend Express (`applications/api/src/server.js`)

Server Express berjalan di `http://localhost:5000` (konfigurasi `PORT`):

| Mount Path | Sumber / Deskripsi |
| :--- | :--- |
| `GET /api/health` | Status kesehatan layanan & lokasi Swagger docs. |
| `/api/docs` | Dokumentasi interaktif Swagger UI (`swagger.js`). |
| `/uploads` | Penyajian file statis untuk gambar produk yang diunggah (`applications/api/uploads/`). |
| `/api/auth` | `authRoutes.js` — Registrasi, login JWT, dan autentikasi user. |
| `/api/products` | `productRoutes.js` — Katalog produk, detail slug/ID, nutrisi, dan ulasan. |
| `/api/categories` | `categoryRoutes.js` — Daftar kategori produk. |
| `/api/cart` | `cartRoutes.js` — Manajemen keranjang belanja sisi server. |
| `/api/orders` | `orderRoutes.js` — Pembuatan order, riwayat order member, dan tracking. |
| `/api/vouchers` | `voucherRoutes.js` — Validasi dan daftar voucher promo. |
| `/api/admin` | `adminRoutes.js` — Dashboard overview, manajemen order, produk, voucher, dan pengaturan. |

---

## 3. Next.js Route Handlers (`applications/web/src/app/api/`)

Frontend Next.js App Router (port `3000`) juga menyediakan server route handlers berikut:

| Endpoint | Fungsi |
| :--- | :--- |
| `/api/checkout` | Proses checkout dengan *address snapshotting* dan pembuatan `orderNumber` + `trackingToken`. |
| `/api/tracking/[token]` | Mengambil status live order, item, dan `statusLogs` berdasarkan `trackingToken` (tanpa login). |
| `/api/webhooks/payment` | Webhook pembayaran otomatis (Midtrans / Xendit) untuk verifikasi & update status `PAYMENT_VERIFIED`. |
| `/api/articles` | Mengambil artikel blog eksternal dengan ISR cache (`3600` detik) dan fallback internal. |

---

## 4. Rute Halaman Frontend (`applications/web/src/app/`)

- **Storefront Publik:** `/`, `/cookies`, `/cookies/[slug]`, `/freshly-baked`, `/custom-box`, `/cart`, `/checkout`, `/order-success/[orderId]`, `/tracking/[token]`, `/blog`, `/blog/[slug]`, `/about`, `/contact`.
- **Autentikasi & Error:** `/login`, `/register`, `/403`.
- **Portal Member:** `/member`, `/member/orders`, `/member/addresses`.
- **Admin CMS:** `/admin`, `/admin/orders`, `/admin/products`, `/admin/products/new`, `/admin/vouchers`, `/admin/cart-rules`.

---

## 5. Proteksi Rute & RBAC (`applications/web/src/middleware.js`)

Middleware Next.js membaca cookie `auth_token` dan `user_role` pada matcher `/admin/:path*`, `/member/:path*`, `/account/:path*`, `/login`, `/register`:

1. **`/admin/*`:** Jika tidak ada `auth_token` ➔ redirect ke `/login?callbackUrl=<path>`. Jika ada token tetapi `user_role !== 'ADMIN'` ➔ redirect ke `/403`.
2. **`/member/*` & `/account/*`:** Jika tidak ada `auth_token` ➔ redirect ke `/login?callbackUrl=<path>`.
3. **`/login` & `/register`:** Jika sudah memiliki `auth_token`, user `ADMIN` diarahkan ke `/admin` dan user lain diarahkan ke `/member`.

---

Lihat juga: [Getting Started](./getting-started.md) • [Testing Guide](./testing.md)
