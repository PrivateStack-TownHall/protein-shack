// External Articles API Client using dedicated .env variables
const EXTERNAL_API_URL = process.env.EXTERNAL_ARTICLES_API_URL || 'https://dummyjson.com/posts';
const EXTERNAL_API_KEY = process.env.EXTERNAL_ARTICLES_API_KEY || 'ps_live_external_article_secret_key';

// Curated Sports Nutrition Fallback Articles in case external API is unreachable offline
const FALLBACK_ARTICLES = [
  {
    id: 1,
    title: 'Hydrolyzed Whey Isolate vs. Micellar Casein: Kapan Waktu Terbaik Konsumsinya?',
    slug: 'whey-isolate-vs-micellar-casein-timing',
    excerpt: 'Memahami kecepatan serap asam amino whey terhidrolisis pasca-latihan dibandingkan pelepasan bertahap micellar casein sebelum tidur.',
    content: `Pemilihan jenis protein sangat menentukan efektivitas sintesis protein otot (MPS) sepanjang hari.

### 1. Hydrolyzed Whey Isolate (Fast-Digesting)
Memiliki rantai peptida yang sudah dipecah sebagian sehingga cepat diserap dalam 20–30 menit setelah latihan beban intensif.

### 2. Micellar Casein (Slow-Release)
Membentuk gel alami di lambung yang melepaskan asam amino secara stabil hingga 7 jam—ideal dikonsumsi sebelum tidur untuk mencegah katabolisme otot.`,
    category: 'Supplement Science',
    readingTime: '5 min read',
    author: 'Tim Riset Nutrisi Protein Shack',
    publishedAt: '24 Oct 2026',
    image: 'https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=800&q=80',
    tags: ['Whey Isolate', 'Casein', 'Muscle Building'],
  },
  {
    id: 2,
    title: 'Panduan Dosis Creatine Monohydrate & Pre-Workout untuk Kekuatan Maksimal',
    slug: 'panduan-creatine-monohydrate-pre-workout',
    excerpt: 'Cara kerja Creapure® 5g harian dalam meningkatkan cadangan ATP serta kombinasi Citrulline dan Beta-Alanine sebelum sesi compound lift.',
    content: `Creatine monohydrate merupakan suplemen performa yang paling banyak teruji secara klinis untuk meningkatkan tenaga eksplosif.

### Konsistensi Lebih Penting dari Timing
Konsumsi rutin 5g setiap hari cukup untuk menjenuhkan cadangan fosfokreatin otot dalam 2–3 minggu tanpa perlu fase loading agresif.

### Sinergi Pre-Workout
Padukan dengan L-Citrulline untuk aliran darah optimal dan elektrolit agar hidrasi seluler tetap terjaga sepanjang latihan.`,
    category: 'Training & Nutrition',
    readingTime: '4 min read',
    author: 'Coach Raka — Strength Specialist',
    publishedAt: '22 Oct 2026',
    image: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=800&q=80',
    tags: ['Creatine', 'Pre-Workout', 'Strength'],
  },
  {
    id: 3,
    title: 'Peran Elektrolit & Omega-3 dalam Pemulihan Otot dan Sendi Atlet',
    slug: 'elektrolit-omega-3-pemulihan-otot',
    excerpt: 'Menghindari kram dan kelelahan dini dengan keseimbangan natrium-kalium-magnesium serta manfaat EPA/DHA untuk inflamasi pasca-latihan.',
    content: `Latihan di iklim tropis menyebabkan tubuh kehilangan elektrolit esensial dalam jumlah besar melalui keringat.

### 1. Hidrasi Seluler Optimal
Mengisi kembali natrium, kalium, dan magnesium menjaga kontraksi otot tetap stabil dan mencegah penurunan fokus di akhir sesi latihan.

### 2. Pemulihan Sendi dengan Omega-3
Asupan EPA dan DHA harian membantu meredakan inflamasi sendi dan mendukung pemulihan jaringan setelah volume latihan tinggi.`,
    category: 'Recovery',
    readingTime: '6 min read',
    author: 'Dr. Sarah — Sports Nutritionist',
    publishedAt: '18 Oct 2026',
    image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=800&q=80',
    tags: ['Hydration', 'Omega-3', 'Recovery'],
  },
];

export async function fetchExternalArticles() {
  try {
    const res = await fetch(`${EXTERNAL_API_URL}?limit=6`, {
      headers: {
        'Authorization': `Bearer ${EXTERNAL_API_KEY}`,
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      console.warn('External Articles API returned status', res.status, '- Using curated fallback articles.');
      return FALLBACK_ARTICLES;
    }

    const data = await res.json();
    if (data.posts && Array.isArray(data.posts)) {
      return data.posts.map((post, idx) => ({
        id: post.id,
        title: post.title,
        slug: post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        excerpt: post.body.substring(0, 140) + '...',
        content: post.body,
        category: post.tags?.[0] ? post.tags[0].toUpperCase() : 'Sports Nutrition',
        readingTime: `${Math.ceil(post.body.length / 250)} min read`,
        author: 'Protein Shack Editorial',
        publishedAt: '24 Oct 2026',
        image: FALLBACK_ARTICLES[idx % FALLBACK_ARTICLES.length].image,
        tags: post.tags || ['Protein', 'Fitness', 'Recovery'],
      }));
    }

    return FALLBACK_ARTICLES;
  } catch (error) {
    console.warn('Failed to reach External Articles API:', error.message, '- Using fallback articles.');
    return FALLBACK_ARTICLES;
  }
}

export async function fetchExternalArticleBySlug(slug) {
  const articles = await fetchExternalArticles();
  return articles.find((a) => a.slug === slug) || FALLBACK_ARTICLES[0];
}
