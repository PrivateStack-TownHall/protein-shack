import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Clock, Share2, Sparkles, BookOpen } from 'lucide-react';
import { fetchExternalArticleBySlug } from '@/services/articleService';

export default async function BlogDetailPage({ params }) {
  const article = await fetchExternalArticleBySlug(params.slug);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-headline font-bold text-on-surface-variant hover:text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Semua Artikel
        </Link>
      </div>

      <header className="space-y-4">
        <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-headline font-bold uppercase tracking-wider">
          {article.category}
        </span>
        <h1 className="font-headline font-black text-3xl sm:text-5xl text-on-surface tracking-tight leading-tight">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant pt-2 border-b border-surface-container pb-6">
          <span className="font-bold text-on-surface">{article.author}</span>
          <span>•</span>
          <span>Dipublikasikan {article.publishedAt}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {article.readingTime}
          </span>
        </div>
      </header>

      {/* Featured Image */}
      <div className="aspect-video relative rounded-3xl overflow-hidden shadow-soft-cocoa border border-surface-container">
        <Image src={article.image} alt={article.title} fill priority className="object-cover" />
      </div>

      {/* Article Body */}
      <div className="prose prose-stone max-w-none text-on-surface-variant text-sm sm:text-base leading-relaxed space-y-6">
        {article.content.split('\n\n').map((paragraph, idx) => (
          <p key={idx} className="whitespace-pre-line leading-relaxed">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Tags */}
      {article.tags && article.tags.length > 0 && (
        <div className="pt-6 border-t border-surface-container flex flex-wrap gap-2 items-center">
          <span className="text-xs font-bold text-on-surface">Topik Terkait:</span>
          {article.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Recommended Stack CTA */}
      <div className="bg-surface-container-low rounded-3xl p-6 sm:p-8 border border-surface-container flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-headline font-bold text-lg text-on-surface">
            Siap Lengkapi Kebutuhan Protein &amp; Latihanmu?
          </h3>
          <p className="text-xs text-on-surface-variant">
            Jelajahi whey isolate, creatine murni, camilan protein, hingga gear latihan teruji lab hari ini.
          </p>
        </div>
        <Link
          href="/products"
          className="px-6 py-3 rounded-full bg-primary text-on-primary font-headline font-bold text-xs shadow-md shrink-0 hover:bg-primary-container transition-all"
        >
          Lihat Katalog Produk
        </Link>
      </div>
    </article>
  );
}
