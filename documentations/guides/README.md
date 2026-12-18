# Dokumentasi Protein Shack (`documentations/guides`)

Panduan teknis dan operasional proyek **Protein Shack** — platform e-commerce nutrisi olahraga & protein cookies (*Fuel Your Gains*).

## Daftar Panduan

| Panduan | Ringkasan Isi |
| :--- | :--- |
| **[Getting Started](./getting-started.md)** | Prasyarat lokal, setup environment (`.env`), menjalankan server, dan akun uji coba RBAC. |
| **[Scripts & Database](./scripts-and-database.md)** | Daftar lengkap script `npm`, helper `db:create`, migrasi Prisma, seeder, serta daftar model/enum database. |
| **[Architecture & API](./architecture-and-api.md)** | Arsitektur `applications/web` (Next.js 14) & `applications/api` (Express + Prisma), daftar endpoint, halaman, dan RBAC middleware. |
| **[Prototype & Brand](./prototype-and-brand.md)** | Panduan UI prototype statis di `prototype/`, fitur demo interaktif, token warna/font, dan aset brand. |
| **[Testing Guide](./testing.md)** | Cara menjalankan test E2E (`npm test`), konfigurasi environment variabel, dan daftar skenario uji. |

---

## Struktur Repositori Saat Ini

```text
Protein Shack/
├── applications/
│   ├── api/                 # Express.js REST API, Prisma ORM, PostgreSQL & Swagger
│   ├── web/                 # Full-Stack Next.js 14 (App Router), Tailwind, Zustand, TanStack
│   └── run-tests.js         # Full-stack integration test runner
├── prototype/               # UI prototype statis multi-halaman (HTML, CSS, JS, Tailwind CDN)
│   └── assets/              # Logo lokal & 47 gambar produk/editorial
├── documentations/
│   ├── brands/              # Logo resmi brand (Logo.png, Protein Shack Logo.png)
│   ├── illustrations/       # Aset ilustrasi (menyusul)
│   └── guides/              # Dokumentasi Markdown proyek (folder ini)
├── package.json             # Task runner root (protein-shack)
├── .gitignore               # Aturan ignore Node, Next.js, .env, build, log, & uploads
└── README.md                # Ringkasan utama proyek
```
