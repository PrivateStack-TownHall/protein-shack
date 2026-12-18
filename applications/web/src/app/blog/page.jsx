import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, Clock, ArrowRight, BookOpen } from 'lucide-react';
import { fetchExternalArticles } from '@/services/articleService';

export const metadata = {
  title: 'Sports Nutrition Journal & Training Tips | Protein Shack',
  description: 'Artikel seputar ilmu nutrisi olahraga, suplementasi whey & creatine, hidrasi, dan strategi pemulihan otot.',
};

export default async function BlogPage() {
  const articles = await fetchExternalArticles();

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5 text-primary" /> External Editorial Feed
        </div>
        <h1 className="font-headline font-extrabold text-4xl sm:text-5xl text-on-surface tracking-tight">
          Sports Nutrition &amp; Performance Journal
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Wawasan berbasis sains seputar suplementasi whey isolate, creatine, hidrasi latihan, dan strategi nutrisi harian.
        </p>
      </div>

      {/* Featured Article Hero */}
      {articles.length > 0 && (
        <div className="bg-surface-container-low rounded-md p-6 sm:p-10 border border-surface-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-soft-cocoa">
          <div className="lg:col-span-6 space-y-4">
            <span className="px-3 py-1 rounded-full bg-primary text-on-primary text-xs font-headline font-bold uppercase tracking-wider">
              {articles[0].category}
            </span>
            <Link href={`/blog/${articles[0].slug}`}>
              <h2 className="font-headline font-extrabold text-2xl sm:text-3xl text-on-surface hover:text-primary transition-colors">
                {articles[0].title}
              </h2>
            </Link>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {articles[0].excerpt}
            </p>
            <div className="flex items-center gap-4 text-xs text-on-surface-variant pt-2">
              <span className="font-semibold text-on-surface">{articles[0].author}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {articles[0].readingTime}
              </span>
            </div>
            <div className="pt-2">
              <Link
                href={`/blog/${articles[0].slug}`}
                className="inline-flex items-center gap-2 text-xs font-headline font-bold text-primary hover:text-primary-container transition-colors"
              >
                <span>Baca Artikel Selengkapnya</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative aspect-video rounded-md overflow-hidden shadow-md">
            <Image
              src={articles[0].image}
              alt={articles[0].title}
              fill
              className="object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
        </div>
      )}

      {/* Articles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.slice(1).map((article) => (
          <article
            key={article.id}
            className="bg-surface-container-low rounded-md p-5 border border-surface-container flex flex-col justify-between hover:shadow-soft-cocoa transition-all"
          >
            <div className="space-y-4">
              <div className="aspect-video relative rounded-md overflow-hidden bg-surface-container-lowest">
                <Image src={article.image} alt={article.title} fill className="object-cover" />
              </div>
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  {article.category}
                </span>
                <Link href={`/blog/${article.slug}`}>
                  <h3 className="font-headline font-bold text-base text-on-surface hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                </Link>
                <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-surface-container flex items-center justify-between text-xs text-on-surface-variant mt-4">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {article.readingTime}
              </span>
              <Link
                href={`/blog/${article.slug}`}
                className="font-headline font-bold text-primary hover:underline flex items-center gap-1"
              >
                <span>Baca</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
