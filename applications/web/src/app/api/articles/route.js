import { NextResponse } from 'next/server';

export const revalidate = 3600; // Next.js ISR: Revalidate cache every 1 hour

const FALLBACK_ARTICLES = [
  {
    id: 'art-01',
    title: 'Berapa Kebutuhan Protein Harian Atlet & Penggiat Gym?',
    slug: 'kebutuhan-protein-harian-atlet',
    category: 'Nutrition Guide',
    excerpt: 'Panduan lengkap menghitung gramatur protein harian (1.6g - 2.2g per kg berat badan) untuk hipertrofi otot optimal tanpa membebani ginjal.',
    content: 'Protein adalah blok pembangun esensial untuk pemulihan dan hipertrofi jaringan otot. Bagi individu yang aktif mengangkat beban, konsumsi protein yang disarankan oleh International Society of Sports Nutrition (ISSN) berkisar antara 1.6 hingga 2.2 gram per kilogram berat badan per hari...',
    author: 'Coach Riko Hendrawan, CSCS',
    readTime: '5 min read',
    publishedAt: '2026-10-20T08:00:00Z',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800',
    tags: ['Protein', 'Hypertrophy', 'Nutrition'],
  },
  {
    id: 'art-02',
    title: 'Creatine Monohydrate: Kapan Waktu Terbaik Mengonsumsinya?',
    slug: 'kapan-waktu-terbaik-minum-creatine',
    category: 'Supplement Science',
    excerpt: 'Membedah mitos loading phase, perbedaan Creapure Jerman vs standar, serta timing konsumsi sebelum atau sesudah latihan.',
    content: 'Creatine monohydrate adalah suplemen paling banyak diteliti di dunia kebugaran. Faktanya, konsistensi harian (3-5 gram per hari) jauh lebih penting daripada jam spesifik saat Anda meminumnya. Namun, mengonsumsinya bersama karbohidrat pasca-latihan dapat meningkatkan penyerapan intraselular...',
    author: 'dr. Satria Wibowo, Sp.KO',
    readTime: '4 min read',
    publishedAt: '2026-10-18T10:30:00Z',
    imageUrl: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=800',
    tags: ['Creatine', 'Creapure', 'Strength'],
  },
  {
    id: 'art-03',
    title: 'Seni Memanggang Protein Cookies: Lembut di Dalam, Berprotein Tinggi',
    slug: 'seni-memanggang-protein-cookies',
    category: 'Behind The Shack',
    excerpt: 'Rahasia di balik batch pre-order Protein Shack: mengapa kami menggunakan 100% isolat murni dan memanggangnya segar setiap minggu.',
    content: 'Banyak protein cookies komersial terasa keras dan chalky seperti karton. Di dapur Protein Shack, kami menguji lebih dari 80 rasio tepung almond, whey isolate mikrofiltrasi, dan mentega organik untuk menghasilkan tekstur fudgy yang memanjakan lidah tanpa gula tebu tambahan...',
    author: 'Chef Adrian (Master Baker)',
    readTime: '6 min read',
    publishedAt: '2026-10-15T14:00:00Z',
    imageUrl: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=800',
    tags: ['Freshly Baked', 'Pre-Order', 'Healthy Snack'],
  },
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '10');
  const tag = searchParams.get('tag');

  const apiUrl = process.env.BLOG_API_URL || process.env.EXTERNAL_ARTICLES_API_URL;
  const apiKey = process.env.EXTERNAL_ARTICLES_API_KEY;

  if (apiUrl && !apiUrl.includes('dummyjson.com/posts')) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

      const res = await fetch(apiUrl, {
        headers,
        next: { revalidate: 3600 },
      });

      if (res.ok) {
        const data = await res.json();
        const articles = Array.isArray(data) ? data : data.articles || data.posts || [];
        return NextResponse.json({
          source: 'external_api',
          count: articles.length,
          data: articles.slice(0, limit),
        });
      }
    } catch (err) {
      console.warn('⚠️ External Blog API unreachable, falling back to curated articles:', err.message);
    }
  }

  // Curated Fallback
  let filtered = FALLBACK_ARTICLES;
  if (tag) {
    filtered = filtered.filter((a) => a.tags.some((t) => t.toLowerCase() === tag.toLowerCase()));
  }

  return NextResponse.json({
    source: 'internal_curated_fallback',
    count: filtered.slice(0, limit).length,
    data: filtered.slice(0, limit),
  });
}
