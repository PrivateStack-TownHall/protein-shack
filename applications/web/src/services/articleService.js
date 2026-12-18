// External Articles API Client using dedicated .env variables
const EXTERNAL_API_URL = process.env.EXTERNAL_ARTICLES_API_URL || 'https://dummyjson.com/posts';
const EXTERNAL_API_KEY = process.env.EXTERNAL_ARTICLES_API_KEY || 'ps_live_external_article_secret_key';

// Artisanal Fallback Articles for High-Protein Bakery in case external API is unreachable offline
const FALLBACK_ARTICLES = [
  {
    id: 1,
    title: 'The Science of Whey Isolate in High-Protein Baking',
    slug: 'science-of-whey-isolate-in-baking',
    excerpt: 'Discover why ultra-filtered whey isolate creates the perfect tender crumb without turning your protein cookies into rubber bricks.',
    content: `When baking with protein powder, texture is everything. Traditional whey concentrate can dry out dough, while pure isolate retains moisture when paired with brown butter and organic almond flour. 

### Why Temperature Matters
Baking at 165°C rather than standard 180°C preserves the branched-chain amino acids (BCAAs) and prevents protein denaturation from hardening the crumb.

### The Secret: Rest the Dough
Chilling the batch for at least 12 hours allows the complex starches to hydrate, giving our Protein Shack cookies their legendary soft, gooey center.`,
    category: 'Baking Tips',
    readingTime: '5 min read',
    author: 'Chef Vincent - Master Baker',
    publishedAt: '24 Oct 2026',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    tags: ['Whey Isolate', 'Baking Science', 'Texture'],
  },
  {
    id: 2,
    title: 'Pre-Workout Fuel: How Much Protein & Fast Carbs Do You Really Need?',
    slug: 'pre-workout-fuel-protein-fast-carbs',
    excerpt: 'Timing your macronutrients before heavy squats: pairing 20g of clean protein with dark cocoa antioxidants for maximum blood flow and pump.',
    content: `Eating 45 minutes before training can make or break your session. A balanced 20g protein cookie paired with unrefined coconut nectar gives sustained glycogen release without insulin spikes.

### The Role of Raw Cacao
Our Aceh Gayo Espresso & Dark Mocha cookies use 85% single-origin cacao. Cacao flavanols increase nitric oxide production, expanding blood vessels and enhancing muscle oxygen delivery.`,
    category: 'Nutrition & Gym',
    readingTime: '4 min read',
    author: 'Dr. Sarah Gym Nutritionist',
    publishedAt: '22 Oct 2026',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    tags: ['Pre-Workout', 'Macronutrients', 'Nitric Oxide'],
  },
  {
    id: 3,
    title: '5 Myths About Sugar-Free Sweets Debunked',
    slug: '5-myths-sugar-free-sweets-debunked',
    excerpt: 'Why plant-based erythritol and monk fruit extracts protect your gut biome while satisfying your midnight sweet tooth cravings.',
    content: `Many people believe sugar-free means full of artificial chemicals. At Protein Shack, we use organic erythritol and monk fruit that pass through the body without spiking blood glucose.

1. **Myth 1: Sugar-free means zero flavor.** False! Brown butter and real Madagascar vanilla bean carry 90% of the dessert aroma.
2. **Myth 2: It causes energy crashes.** Quite the opposite: with zero sucrose, your energy remains stable throughout the afternoon.`,
    category: 'Healthy Living',
    readingTime: '6 min read',
    author: 'Elena Health Specialist',
    publishedAt: '18 Oct 2026',
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
    tags: ['Sugar-Free', 'Keto', 'Gut Health'],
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
        category: post.tags?.[0] ? post.tags[0].toUpperCase() : 'Baking Stories',
        readingTime: `${Math.ceil(post.body.length / 250)} min read`,
        author: 'Protein Shack Editorial',
        publishedAt: '24 Oct 2026',
        image: FALLBACK_ARTICLES[idx % FALLBACK_ARTICLES.length].image,
        tags: post.tags || ['Protein', 'Artisanal'],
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
