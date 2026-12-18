# Scripts & Database Guide

Referensi lengkap seluruh perintah `npm` di root `package.json` serta manajemen schema & database PostgreSQL menggunakan Prisma.

---

## 1. Daftar Script Root (`package.json`)

Semua script root menggunakan `npm --prefix` ke `applications/api` atau `applications/web`.

### Setup & Instalasi
| Script | Perintah yang Dijalankan | Fungsi |
| :--- | :--- | :--- |
| `npm run setup` | `install:all && setup:env && db:setup` | Setup awal menyeluruh dari instalasi hingga seed DB. |
| `npm run setup:env` | Script Node copy `.env.example` | Menyalin `.env.example` ke `.env` & `.env.local` jika belum ada. |
| `npm run install:all` | `install:backend && install:frontend` | Install dependencies API dan Web. |
| `npm run install:backend` | `npm --prefix applications/api install` | Install dependencies backend saja. |
| `npm run install:frontend` | `npm --prefix applications/web install` | Install dependencies frontend saja. |

### Menjalankan, Build, Lint & Test
| Script | Fungsi |
| :--- | :--- |
| `npm run dev:backend` | Menjalankan Express API dengan `node --watch-path=src src/server.js`. |
| `npm run dev:frontend` | Menjalankan Next.js dev server pada port `3000`. |
| `npm run start:backend` | Menjalankan Express API mode production (`node src/server.js`). |
| `npm run start:frontend` | Menjalankan Next.js production server pada port `3000`. |
| `npm run build` / `npm run build:frontend` | Build aplikasi Next.js (`next build`). |
| `npm run lint` / `npm run lint:frontend` | Menjalankan ESLint Next.js (`next lint`). |
| `npm test` | Menjalankan full-stack integration test (`node applications/run-tests.js`). |

### Database & Prisma
| Script | Target di `applications/api` | Fungsi |
| :--- | :--- | :--- |
| `npm run db:create` | `node prisma/create-db.js` | Membuat database PostgreSQL otomatis via `psql`. |
| `npm run db:generate` | `prisma generate` | Generate Prisma Client sesuai `schema.prisma`. |
| `npm run db:migrate` | `prisma migrate dev` | Membuat dan menerapkan migrasi development. |
| `npm run db:migrate:deploy` | `prisma migrate deploy` | Menerapkan migrasi tertunda di lingkungan staging/production. |
| `npm run db:migrate:status` | `prisma migrate status` | Mengecek status sinkronisasi migrasi. |
| `npm run db:push` *(alias `prisma:push`)* | `prisma db push` | Push perubahan schema langsung ke database tanpa file migrasi. |
| `npm run db:seed` *(alias `prisma:seed`)* | `node prisma/seed.js` | Menjalankan database seeder. |
| `npm run db:reset` | `prisma migrate reset` | Reset database, apply semua migrasi, dan jalankan seeder otomatis. |
| `npm run db:studio` *(alias `prisma:studio`)* | `prisma studio` | Membuka Prisma Studio GUI di browser. |
| `npm run db:setup` | `db:create && db:generate && db:migrate && db:seed` | Menyiapkan database dari nol sampai terisi data awal. |

> Di `applications/api/package.json`, konfigurasi `"prisma": { "seed": "node prisma/seed.js" }` sudah disetel sehingga `prisma migrate reset` dan `prisma db seed` otomatis mengenali seeder.

---

## 2. Cara Kerja `npm run db:create`

Script `applications/api/prisma/create-db.js`:
1. Membaca `DATABASE_URL` dari `applications/api/.env`.
2. Memvalidasi protokol (`postgresql:` / `postgres:`) dan nama database.
3. Menghubungi database maintenance `postgres` menggunakan `psql` (`PGPASSWORD` dan `PGSSLMODE` diatur lewat environment proses tanpa mencetak kredensial ke console).
4. Mengecek `pg_database`: jika database sudah ada, keluar sukses (`0`); jika belum ada, menjalankan `CREATE DATABASE "<nama_db>";`.

---

## 3. Perbedaan Perintah Prisma

- **`db:migrate` (`prisma migrate dev`):** Untuk development; membuat file SQL migrasi baru di `applications/api/prisma/migrations/`.
- **`db:migrate:deploy`:** Untuk server/CI; hanya mengeksekusi migrasi yang sudah ada tanpa membuat migrasi baru.
- **`db:push`:** Untuk prototyping cepat tanpa riwayat file migrasi.
- **`db:reset`:** Menghapus isi database, mengulang seluruh migrasi, lalu memicu `seed.js`.
- **`db:seed`:** Mengisi ulang data awal. **Perhatian:** `applications/api/prisma/seed.js` menghapus semua baris pada seluruh tabel (`deleteMany`) sebelum memasukkan data baru.

---

## 4. Schema Database (`applications/api/prisma/schema.prisma`)

**4 Enums:**
- `Role`: `GUEST`, `MEMBER`, `ADMIN`
- `OrderStatus`: `PENDING_PAYMENT`, `PAYMENT_VERIFIED`, `PROCESSING`, `PACKING`, `OUT_FOR_DELIVERY`, `COMPLETED`, `CANCELLED`
- `PaymentStatus`: `UNPAID`, `PAID`, `EXPIRED`, `FAILED`
- `PaymentGateway`: `MIDTRANS`, `XENDIT`, `MANUAL`

**14 Models:**
`User`, `Address`, `Category`, `Product`, `Order`, `OrderItem`, `Transaction`, `OrderStatusLog`, `Notification`, `Review`, `Cart`, `CartItem`, `Voucher`, `SiteSetting`.

**Kode Voucher Hasil Seeder (`seed.js`):**
- `PROSHA10`
- `FREEONGKIR`
- `GAINS20`

---

Lihat juga: [Getting Started](./getting-started.md) • [Architecture & API](./architecture-and-api.md)
