import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Sparkles,
  Dumbbell,
  Flame,
  ShieldCheck,
  HeartPulse,
  Droplets,
  PackageCheck,
  Zap,
  Target,
  Award,
} from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';

async function getFeaturedProducts() {
  try {
    const res = await fetch('http://localhost:5000/api/products/featured', {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.products || [];
  } catch (error) {
    console.warn('Backend not reachable on SSR, using empty fallback', error.message);
    return [];
  }
}

export default async function HomePage() {
  const featured = await getFeaturedProducts();

  // 6 Launch Categories
  const launchCategories = [
    {
      title: 'Protein & Muscle Building',
      slug: 'protein-muscle-building',
      desc: 'Whey Isolate, Casein, Mass Gainer, dan RTD Protein untuk hipertrofi otot maksimal.',
      icon: Dumbbell,
      count: 'Whey, Isolate, Gainer',
      image: 'https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Performance Supplements',
      slug: 'performance-supplements',
      desc: 'Creatine Monohydrate, Pre-Workout ledakan tenaga, Beta-Alanine, dan Citrulline.',
      icon: Flame,
      count: 'Creatine & PWO',
      image: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Healthy Snacks & Energy',
      slug: 'healthy-snacks-energy',
      desc: 'Protein Bar, Artisanal Protein Cookies, Nut Butter, dan camilan sehat rendah gula.',
      icon: Sparkles,
      count: 'Bars & Cookies',
      image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Vitamins & Wellness',
      slug: 'vitamins-wellness',
      desc: 'Multivitamin atlet, Omega-3 minyak ikan Alaska murni, Zinc, dan Magnesium.',
      icon: HeartPulse,
      count: 'Vitamins & Minerals',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Hydration & Recovery',
      slug: 'hydration-recovery',
      desc: 'Elektrolit seluler, minuman pemulihan glikogen, dan foam roller deep-tissue.',
      icon: Droplets,
      count: 'Electrolytes & Tools',
      image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Gym Accessories',
      slug: 'gym-accessories',
      desc: 'Shaker baja tahan karat insulated, lifting straps katun tebal, dan perlengkapan gym.',
      icon: PackageCheck,
      count: 'Shaker & Straps',
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    },
  ];

  // Goal-based collections
  const goalCollections = [
    { title: 'Muscle Building', subtitle: 'Protein, Creatine, Mass Gainer', href: '/products?collection=Muscle Building' },
    { title: 'Pre-Workout Essentials', subtitle: 'Pre-workout, Shaker, Hidrasi', href: '/products?collection=Pre-Workout Essentials' },
    { title: 'Recovery Essentials', subtitle: 'Protein, Elektrolit, Recovery Tools', href: '/products?collection=Recovery Essentials' },
    { title: 'Healthy Daily Routine', subtitle: 'Vitamin, Mineral, Protein Snacks', href: '/products?collection=Healthy Daily Routine' },
    { title: 'Gym Starter Kit', subtitle: 'Shaker, Straps, Protein Pilihan', href: '/products?collection=Gym Starter Kit' },
    { title: 'On-the-Go Nutrition', subtitle: 'RTD Protein, Protein Bar Sachet', href: '/products?collection=On-the-Go Nutrition' },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-8xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container text-xs font-headline font-bold uppercase tracking-widest shadow-sm">
            <Flame className="w-3.5 h-3.5 text-primary" />
            <span>One-Stop Sports Nutrition & Fitness Store</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold font-headline text-on-background tracking-tighter leading-[1.08]">
            Fuel Your <br />
            <span className="text-primary italic font-serif">Gains.</span> <br />
            <span className="text-primary-container">Break Your Limits.</span>
          </h1>

          <p className="text-lg text-on-surface-variant max-w-xl leading-relaxed font-body">
            Toko online lengkap untuk mendukung rutinitas gym dan gaya hidup aktif Anda. Dari <strong className="text-on-surface font-semibold">100% Grass-Fed Whey Isolate</strong>, Creapure® Creatine murni, Pre-Workout berdaya ledak tinggi, hingga camilan berprotein dan aksesoris gym esensial.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/products"
              className="rounded-md bg-primary text-on-primary px-8 py-4 font-headline font-bold text-base hover:bg-primary-container transition-all duration-300 shadow-xl shadow-primary/20 flex items-center gap-2 hover:scale-[1.02]"
            >
              <span>Belanja Semua Produk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/bundles"
              className="rounded-md border-2 border-outline-variant bg-surface-container-low px-8 py-4 font-headline font-bold text-base text-primary hover:bg-surface-container transition-colors"
            >
              Rakit Fitness Stack
            </Link>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-surface-container text-xs text-on-surface-variant">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span className="font-semibold">100% Original & Lab-Tested</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary shrink-0" />
              <span className="font-semibold">Same-Day Delivery Ready</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-primary shrink-0" />
              <span className="font-semibold">BPOM & Halal Certified</span>
            </div>
          </div>
        </div>

        {/* Hero Product Visual Showcase */}
        <div className="lg:col-span-5 relative">
          <div className="absolute -top-12 -right-12 w-72 h-72 bg-secondary-container/50 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-primary-fixed/40 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 bg-surface-container-low p-6 rounded-md shadow-xl border border-surface-container">
            <div className="aspect-square relative rounded-md overflow-hidden shadow-inner bg-surface-container-lowest">
              <Image
                src="https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=800&q=80"
                alt="Gold Standard 100% Whey Isolate"
                fill
                priority
                className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>

            {/* Floating Tag */}
            <div className="absolute -bottom-6 -left-6 bg-surface-container-lowest p-4 rounded-md shadow-floating border border-surface-container flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-accent-gold/20 flex items-center justify-center text-accent-gold">
                <Dumbbell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-headline font-extrabold text-sm text-on-surface">27g Whey Isolate Murni</p>
                <p className="text-[11px] text-on-surface-variant font-medium">BCAA 6.2g • Bebas Gula Pasir</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Goal-Based Collections (Belanja Berdasarkan Target) */}
      <section className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-1">
              <Target className="w-4 h-4 text-accent-gold" /> Belanja Berdasarkan Target
            </div>
            <h2 className="font-headline font-extrabold text-3xl sm:text-4xl text-on-surface">
              Temukan Produk Sesuai Sasaran Latihan Anda
            </h2>
          </div>

          <Link href="/products" className="text-xs font-headline font-bold text-primary hover:underline flex items-center gap-1">
            <span>Lihat Semua Katalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {goalCollections.map((col, idx) => (
            <Link
              key={idx}
              href={col.href}
              className="group p-6 rounded-md bg-surface-container-low border border-surface-container hover:border-primary hover:shadow-soft-cocoa transition-all duration-300 flex items-center justify-between"
            >
              <div className="space-y-1">
                <h3 className="font-headline font-bold text-lg text-on-surface group-hover:text-primary transition-colors">
                  {col.title}
                </h3>
                <p className="text-xs text-on-surface-variant font-medium">
                  {col.subtitle}
                </p>
              </div>
              <div className="w-10 h-10 rounded-md bg-surface-container flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all shrink-0">
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6 Launch Categories Grid */}
      <section className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-primary font-headline">
            Kategori Utama Peluncuran
          </span>
          <h2 className="font-headline font-extrabold text-3xl sm:text-4xl text-on-surface">
            Ekosistem Nutrisi & Suplemen Lengkap
          </h2>
          <p className="text-sm text-on-surface-variant">
            Pilih dari 6 pilar kategori kami yang dirancang khusus untuk atlet dan pecinta fitness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {launchCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link
                key={idx}
                href={`/products?category=${cat.slug}`}
                className="group rounded-md bg-surface-container-low border border-surface-container overflow-hidden hover:shadow-soft-cocoa transition-all flex flex-col justify-between"
              >
                <div className="aspect-video relative overflow-hidden bg-surface-container-lowest">
                  <Image src={cat.image} alt={cat.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-on-background/70 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 text-accent-gold" />
                    <span>{cat.count}</span>
                  </div>
                </div>

                <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-headline font-bold text-xl text-on-surface group-hover:text-primary transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="pt-4 flex items-center text-xs font-headline font-bold text-primary gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Eksplor Kategori</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products Showcase */}
      <section className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-1">
              <Sparkles className="w-3.5 h-3.5 text-accent-gold" /> Top Rated Fitness Nutrition
            </div>
            <h2 className="font-headline font-extrabold text-3xl sm:text-4xl text-on-surface">
              Produk Paling Banyak Dipilih
            </h2>
          </div>

          <Link
            href="/products"
            className="text-sm font-headline font-bold text-primary hover:text-primary-container flex items-center gap-1.5 transition-colors"
          >
            <span>Semua Produk ({featured.length || 12}+ Item)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Banner Fitness Stack Builder */}
      <section className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-md p-8 sm:p-12 shadow-soft-cocoa grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-accent-gold font-headline">
              Bundle & Save Deals
            </span>
            <h2 className="font-headline font-extrabold text-3xl sm:text-4xl text-white">
              Rakit Fitness Stack &amp; Paket Suplemen Anda Sendiri
            </h2>
            <p className="text-sm text-[#ffe3d1] leading-relaxed max-w-xl">
              Gabungkan suplemen harian, botol shaker baja insulated, dan camilan protein favorit Anda dalam 1 stack hemat (3 atau 5 item) dengan potongan otomatis hingga 15%.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/bundles"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-md bg-accent-gold text-on-surface font-headline font-black text-sm uppercase tracking-wider hover:bg-white transition-all shadow-lg hover:scale-105"
              >
                <span>Mulai Rakit Stack Hemat</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/calculator"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-md border border-white/30 text-white font-headline font-bold text-sm hover:bg-white/10 transition-all"
              >
                <span>Hitung Kebutuhan Protein</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 relative aspect-video sm:aspect-square rounded-md overflow-hidden shadow-lg border border-white/20">
            <Image
              src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80"
              alt="Gym Starter Bundle"
              fill
              className="object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
