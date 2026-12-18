# Testing Guide

Panduan menjalankan full-stack integration test suite pada `applications/run-tests.js`.

---

## 1. Prasyarat Sebelum Menjalankan Test

Test suite ini melakukan HTTP request nyata ke backend API dan frontend Next.js. Pastikan kedua server sudah aktif terlebih dahulu:

```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```

> **Peringatan Data:** Menjalankan test suite terhadap server aktif akan mengeksekusi `POST /api/checkout` yang **menyisipkan 1 order uji coba baru** ke database PostgreSQL.

---

## 2. Cara Menjalankan

Dari root repositori:

```bash
npm test
```

Atau langsung menjalankan file runner:

```bash
node applications/run-tests.js
```

Jika salah satu server belum berjalan, runner akan menampilkan pesan `Connection refused` beserta instruksi menjalankan `npm run dev:backend` dan `npm run dev:frontend`, lalu keluar dengan kode status `1`.

---

## 3. Konfigurasi Environment Test

Secara default `applications/run-tests.js` membaca `applications/api/.env` lalu `applications/web/.env.local` (tanpa menimpa variabel environment yang sudah di-set di shell) dan mendukung override berikut:

| Variabel | Default | Keterangan |
| :--- | :--- | :--- |
| `API_URL` | `http://localhost:5000` | URL dasar Express API (otomatis menghapus akhiran `/api` dari `NEXT_PUBLIC_API_URL` jika ada). |
| `API_PORT` / `PORT` | `5000` | Port backend fallback jika `API_URL` tidak disetel. |
| `WEB_URL` | `http://localhost:3000` | URL dasar frontend Next.js (fallback ke `NEXT_PUBLIC_APP_URL` / `CLIENT_URL`). |
| `TEST_ADMIN_EMAIL` | `admin@prosha.com` | Email akun admin untuk uji login & CMS. |
| `TEST_ADMIN_PASSWORD` | `Admin123!` | Password akun admin untuk uji login. |
| `TEST_TIMEOUT_MS` | `10000` | Timeout per request HTTP/HTTPS dalam milidetik. |

---

## 4. Cakupan 9 Skenario Pengujian (`applications/run-tests.js`)

1. **Backend Catalog API:** Memastikan `GET /api/products` mengembalikan HTTP `200` dan minimal 1 produk.
2. **Admin Auth & Login:** Login via `POST /api/auth/login` dan memastikan JWT token diterima.
3. **Admin Overview Analytics:** Memverifikasi `GET /api/admin/overview` dengan Bearer token mengembalikan HTTP `200`.
4. **Frontend Checkout API:** Simulasi checkout lewat `POST /api/checkout`, memastikan `success: true`, `trackingToken`, dan `orderNumber` terbentuk.
5. **Frontend Live Tracking API:** Memverifikasi `GET /api/tracking/[token]` mengembalikan snapshot alamat, kurir, item, dan `statusLogs`.
6. **Backend Admin Orders API:** Memastikan order baru muncul pada `GET /api/admin/orders`.
7. **Public Pages Rendering:** Memastikan halaman `/`, `/cookies`, `/cart`, `/checkout`, `/tracking/[token]`, `/about`, dan `/contact` mengembalikan HTTP `200`.
8. **RBAC Middleware Guard:** Memastikan akses `/admin` tanpa sesi di-redirect (`HTTP 307`) ke `/login`.
9. **Authenticated Admin Pages:** Memastikan `/admin`, `/admin/orders`, `/admin/products`, `/admin/vouchers`, dan `/admin/cart-rules` mengembalikan HTTP `200` dengan cookie admin.

---

Lihat juga: [Getting Started](./getting-started.md) • [Architecture & API](./architecture-and-api.md)
