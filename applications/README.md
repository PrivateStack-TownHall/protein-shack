# Applications Workspace — Protein Shack

Workspace inti aplikasi **Protein Shack** yang menaungi layanan backend REST API, aplikasi web storefront & backoffice, serta full-stack integration test runner.

---

## 📁 Struktur Modul

```text
applications/
├── api/                 # Express.js REST API (ESM), Prisma 5 ORM, PostgreSQL & Swagger (/api/docs)
├── web/                 # Next.js 14 App Router, Tailwind CSS, Zustand, TanStack Query & Table
│   └── run-tests.js     # Full-Stack Integration & E2E Test Suite (API + Web + RBAC)
└── README.md            # Dokumentasi workspace applications
```

---

## 🚀 Perintah Utama (Dari Root Repositori)

```bash
# Setup environment & database PostgreSQL
npm run setup

# Menjalankan server development
npm run dev:backend      # Express API + Swagger di http://localhost:5000
npm run dev:frontend     # Next.js App Router di http://localhost:3000

# Manajemen database & Prisma
npm run db:create
npm run db:migrate
npm run db:seed
npm run db:studio

# Menjalankan full-stack test suite (pastikan backend & frontend aktif)
npm test
```

---

## 👥 Akun Seed Awal (RBAC)

| Role | Email | Password | Hak Akses & Fitur |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `vincent@owner.com` (Owner) / `admin@mail.com` | `123` | Backoffice (`/admin/*`), CRUD Produk, Manajemen Resi, Diskon |
| **MEMBER** | `tests@mail.com` / `dino@mail.com` / `dina@mail.com` | `123` | Portal Member (`/member/*`), Multi-Address Book (`/member/addresses`), Riwayat Pesanan |
| **GUEST** | - | - | Belanja instan tanpa password, Live Order Tracking via `trackingToken` |

---

## 🌿 Alur Pengembangan Branch (`applications`)

Branch `applications` berfungsi sebagai branch induk pengembangan aplikasi yang diturunkan dari `development`:

1. Setiap modul atau fitur baru dikembangkan pada sub-branch `feature/<nama-modul>` dari `applications` (contoh: `feature/api-core-db`, `feature/api-modules`, `feature/web-foundation`, `feature/web-storefront`, `feature/web-member-admin`).
2. Setelah lulus review & pengujian, sub-branch `feature/*` di-merge melalui Pull Request ke `applications`.
3. Rilis aplikasi yang sudah terintegrasi penuh di `applications` kemudian di-merge melalui Pull Request ke `development`.
