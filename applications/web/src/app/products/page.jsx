'use client';

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, Sparkles, Target, RotateCcw } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import apiClient from '@/services/apiClient';

const GOAL_COLLECTIONS = [
  'Muscle Building',
  'Pre-Workout Essentials',
  'Recovery Essentials',
  'Healthy Daily Routine',
  'Gym Starter Kit',
  'On-the-Go Nutrition',
];

function CatalogContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialCollection = searchParams.get('collection') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCollection, setSelectedCollection] = useState(initialCollection);
  const [minProtein, setMinProtein] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');

  // Keep state in sync with URL queries
  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setSelectedCollection(searchParams.get('collection') || '');
  }, [searchParams]);

  // Fetch Categories
  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.get('/categories'),
  });

  // Fetch Products with filters
  const { data: prodData, isLoading } = useQuery({
    queryKey: ['products', selectedCategory, selectedCollection, minProtein, search, sort],
    queryFn: () => {
      const params = {};
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (selectedCollection) params.collection = selectedCollection;
      if (minProtein) params.minProtein = minProtein;
      if (search) params.search = search;
      if (sort) params.sort = sort;
      return apiClient.get('/products', { params });
    },
  });

  const categories = useMemo(() => catData?.categories || [], [catData]);
  const products = useMemo(() => prodData?.products || [], [prodData]);

  const handleReset = useCallback(() => {
    setSelectedCategory('all');
    setSelectedCollection('');
    setMinProtein('');
    setSearch('');
    setSort('');
  }, []);

  const handleCategoryClick = useCallback((slug) => {
    setSelectedCategory(slug);
  }, []);

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === 'all') return null;
    return categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory;
  }, [categories, selectedCategory]);

  return (
    <div className="space-y-10">
      {/* Filter and Search Bar */}
      <div className="bg-surface-container-low p-6 rounded-md border border-surface-container space-y-5 shadow-sm">
        <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari produk (cth: Whey Isolate, Creatine, Shaker, BCAA)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs font-headline pl-10 pr-4 py-3 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:outline-none focus:border-primary text-on-surface"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Goal Collection Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-primary" /> Target:
              </span>
              <select
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                className="text-xs font-headline font-semibold px-3 py-2.5 rounded-md bg-surface-container-lowest border border-surface-container-highest text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="">Semua Target Latihan</option>
                {GOAL_COLLECTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Protein Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Protein:</span>
              <select
                value={minProtein}
                onChange={(e) => setMinProtein(e.target.value)}
                className="text-xs font-headline font-semibold px-3 py-2.5 rounded-md bg-surface-container-lowest border border-surface-container-highest text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="">Semua Kadar</option>
                <option value="15">15g+ Protein</option>
                <option value="25">25g+ Protein</option>
                <option value="30">30g+ Protein</option>
              </select>
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Urutan:
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="text-xs font-headline font-semibold px-3 py-2.5 rounded-md bg-surface-container-lowest border border-surface-container-highest text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="">Terbaru</option>
                <option value="protein_desc">Protein Tertinggi</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {/* 6 Core Categories Pills */}
        <div className="space-y-2 border-t border-surface-container pt-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => handleCategoryClick('all')}
              className={`px-4 py-2 rounded-md text-xs font-headline font-bold shrink-0 transition-all ${
                selectedCategory === 'all'
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              Semua Kategori
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`px-4 py-2 rounded-md text-xs font-headline font-bold shrink-0 transition-all ${
                  selectedCategory === cat.slug
                    ? 'bg-primary text-on-primary shadow-md'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {cat.name} ({cat.productCount})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Filter Indicators */}
      {(selectedCategory !== 'all' || selectedCollection || minProtein || search) && (
        <div className="flex items-center gap-2 text-xs text-on-surface-variant flex-wrap">
          <span className="font-bold text-on-surface">Filter Aktif:</span>
          {activeCategoryName && (
            <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-bold">
              Kategori: {activeCategoryName}
            </span>
          )}
          {selectedCollection && (
            <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-bold">
              Target: {selectedCollection}
            </span>
          )}
          {minProtein && (
            <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-bold">
              Min. Protein: {minProtein}g+
            </span>
          )}
          {search && (
            <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-bold">
              Pencarian: &quot;{search}&quot;
            </span>
          )}
          <button
            onClick={handleReset}
            className="text-xs text-error font-bold hover:underline ml-2 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset Filter
          </button>
        </div>
      )}

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-12">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-96 rounded-md bg-surface-container animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 space-y-3 bg-surface-container-low rounded-md border border-surface-container">
          <p className="font-headline font-bold text-lg text-on-surface">Tidak ada produk yang sesuai filter</p>
          <p className="text-xs text-on-surface-variant">Coba kurangi kata kunci pencarian atau pilih kategori lain.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> Fitness & Sports Nutrition Catalog
        </div>
        <h1 className="font-headline font-extrabold text-4xl sm:text-5xl text-on-surface tracking-tight">
          Katalog Suplemen & Nutrisi Olahraga
        </h1>
        <p className="text-sm text-on-surface-variant max-w-2xl leading-relaxed">
          Temukan whey protein murni, suplemen performa teruji lab, camilan bernutrisi, dan perlengkapan gym untuk bahan bakar latihan harianmu.
        </p>
      </div>

      <Suspense fallback={<div className="h-96 rounded-md bg-surface-container animate-pulse" />}>
        <CatalogContent />
      </Suspense>
    </div>
  );
}
