# Prototype UI & Brand Guidelines

Panduan prototype tampilan statis di folder `prototype/` serta aset & token brand di `documentations/brands/`.

---

## 1. Struktur Folder `prototype/`

Folder `prototype/` berisi prototype UI statis menggunakan HTML, CSS, dan JavaScript biasa (**terpisah sepenuhnya** dari aplikasi Next.js/Express di `applications/`):

- **9 Halaman HTML:**
  - `index.html` — Landing page *Fuel Your Gains*, hero, produk favorit, jadwal oven, testimoni, & newsletter.
  - `cookies.html` — Katalog cookies protein lengkap dengan filter rasa.
  - `freshly-baked.html` — Jadwal batch oven terbaru & countdown rilis berikutnya.
  - `product.html` — Halaman detail *Triple Chocolate Chunk Protein Cookie* beserta macro badges & pemilih paket.
  - `cart.html` — Halaman keranjang *Your Protein Box* dengan ringkasan order & promo.
  - `blog.html` — Jurnal nutrisi & baking protein dengan filter kategori.
  - `blog-detail.html` — Artikel lengkap *The Science of High-Protein Baking*.
  - `about.html` — Cerita brand Protein Shack, misi, visi, dan pilar utama.
  - `contact.html` — Formulir kontak, kanal email/WhatsApp, dan lokasi studio Senopati.
- **File & Aset Bersama:**
  - `tailwind-config.js` — Konfigurasi tema Tailwind CDN.
  - `style.css` — Custom CSS (`.crumb-texture`, `.signature-gradient`, `.glass-card`, `.editorial-shadow`, toast, nav aktif).
  - `script.js` — Logika interaktif client-side tanpa dependensi eksternal.
  - `assets/logo.png` — Salinan logo lokal untuk prototype.
  - `assets/images/` — **47 gambar lokal** (`img-01.*` – `img-47.*`) sehingga seluruh gambar tetap tampil offline.

---

## 2. Fitur Interaktif Demo (`prototype/script.js`)

- **Navigasi Aktif & Menu Mobile:** Menandai link navbar sesuai halaman aktif (`product.html` memetakan ke `Cookies`, `blog-detail.html` ke `Blog`) dan toggle menu mobile.
- **Keranjang `localStorage` (`ps_prototype_cart`):** Terisi otomatis dengan 2 item demo pada kunjungan pertama, mendukung tambah item (`[data-add-to-cart]`), ubah jumlah (`+`/`-`), hapus item, dan sinkronisasi badge keranjang di navbar.
- **Simulasi Ongkir & Promo:** Ongkir flat `Rp 15.000` dengan gratis ongkir otomatis untuk subtotal `>= Rp 200.000`. Kode promo demo **`PROSHA15`** memberi diskon 15% (khusus demo di `prototype/`, terpisah dari kode voucher database di `seed.js`).
- **Detail Produk & Filter:** Switcher thumbnail gambar, pilihan paket (`Single 90g` Rp 45.000, `Box of 4` Rp 170.000, `Box of 6` Rp 249.000), filter kategori di `cookies.html` & `blog.html`, serta toast feedback pada form & checkout demo.

---

## 3. Cara Membuka Prototype

Buka `prototype/index.html` langsung di browser, atau jalankan static file server dari folder `prototype/`:

```bash
npx --yes serve prototype
```

> **Catatan:** Seluruh gambar & logo sudah tersimpan lokal di `prototype/assets/`, namun Tailwind CDN, Google Fonts (*Plus Jakarta Sans* & *Be Vietnam Pro*), dan *Material Symbols Outlined* tetap membutuhkan koneksi internet.

---

## 4. Token Brand & Aset (`documentations/brands/` & `tailwind-config.js`)

- **Tagline:** *Fuel Your Gains*
- **Aset Logo Resmi (`documentations/brands/`):** `Logo.png` dan `Protein Shack Logo.png`
- **Tipografi:** Headline/Label `Plus Jakarta Sans` • Body `Be Vietnam Pro`
- **Palet Warna Utama (`prototype/tailwind-config.js`):**

| Token | Hex | Kegunaan |
| :--- | :--- | :--- |
| `primary` | `#6f4627` | Warna utama brand (Dark Roast) |
| `primary-container` | `#8b5e3c` | Gradien CTA & aksen hangat (Walnut) |
| `tertiary` | `#764137` | Aksen sekunder hangat (Toasted Copper) |
| `on-background` | `#2e1505` | Teks utama kontras tinggi |
| `surface` / `background` | `#fff8f6` | Kanvas latar utama (Vanilla Canvas) |
| `surface-container` | `#ffeae0` | Permukaan kartu & bagian konten |
