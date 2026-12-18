'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  PackageCheck,
  Target,
} from 'lucide-react';
import apiClient from '@/services/apiClient';
import { useCartStore } from '@/stores/useCartStore';
import { formatIDR } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCartStore();

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => apiClient.get(`/products/${slug}`),
  });

  const product = data?.product;
  const related = data?.related || [];

  const images = useMemo(() => {
    if (!product) return [];
    if (product.gallery && product.gallery.length > 0) return product.gallery;
    return [product.image];
  }, [product]);

  const totalPrice = useMemo(() => {
    if (!product) return 0;
    return product.price * quantity;
  }, [product, quantity]);

  const dietaryTagsList = useMemo(() => {
    if (!product?.dietaryTags) return [];
    return product.dietaryTags.split(',').map((t) => t.trim()).filter(Boolean);
  }, [product]);

  const isSupplementOrFood = useMemo(() => {
    if (!product) return true;
    return Boolean(product.servingSize || product.protein > 0 || product.calories > 0);
  }, [product]);

  const pricePerServing = useMemo(() => {
    if (!product || !product.servingsPerContainer || product.servingsPerContainer <= 1) return null;
    return Math.round(product.price / product.servingsPerContainer);
  }, [product]);

  const handleAddToCart = useCallback(() => {
    if (product) {
      addItem(product, quantity, 'single');
    }
  }, [addItem, product, quantity]);

  const handleDecreaseQuantity = useCallback(() => {
    setQuantity((q) => Math.max(1, q - 1));
  }, []);

  const handleIncreaseQuantity = useCallback(() => {
    setQuantity((q) => q + 1);
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-8xl mx-auto px-4 py-20 animate-pulse space-y-8">
        <div className="h-6 w-48 bg-surface-container rounded-md" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 h-[480px] bg-surface-container rounded-md" />
          <div className="lg:col-span-6 space-y-6">
            <div className="h-10 w-3/4 bg-surface-container rounded-md" />
            <div className="h-20 bg-surface-container rounded-md" />
            <div className="h-32 bg-surface-container rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 space-y-4 px-4">
        <p className="font-headline font-bold text-2xl text-on-surface">Produk Tidak Ditemukan</p>
        <p className="text-xs text-on-surface-variant">Produk ini mungkin telah habis atau sedang dalam proses re-stock.</p>
        <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary font-bold text-xs">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Breadcrumb Back Link */}
      <div>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-xs font-headline font-bold text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Produk</span>
        </Link>
      </div>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square relative rounded-md overflow-hidden bg-surface-container-lowest border border-surface-container shadow-sm p-3">
            <Image
              src={images[activeImageIndex] || product.image}
              alt={product.name}
              fill
              priority
              className="object-cover rounded-md"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-20 h-20 rounded-md overflow-hidden border-2 shrink-0 transition-all ${
                    activeImageIndex === idx ? 'border-primary shadow-md' : 'border-surface-container opacity-70'
                  }`}
                >
                  <Image src={img} alt={`${product.name} thumb ${idx}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Buying Flow */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-headline font-extrabold text-primary uppercase tracking-wider">
                {product.brand || 'Protein Shack Labs'}
              </span>
              <span>•</span>
              <span className="text-xs text-on-surface-variant font-medium">
                {product.subCategory || product.category?.name}
              </span>

              {product.badgeText && (
                <span className="px-3 py-1 rounded-full bg-[#ffdf9b] text-[#553000] font-headline font-extrabold text-xs shadow-sm flex items-center gap-1.5 ml-auto">
                  <Sparkles className="w-3.5 h-3.5 text-[#8f5200]" /> {product.badgeText}
                </span>
              )}
            </div>

            <h1 className="font-headline font-extrabold text-3xl sm:text-4xl text-on-surface tracking-tight">
              {product.name}
            </h1>

            {/* Price Block */}
            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="font-headline font-black text-2xl sm:text-3xl text-primary">
                {formatIDR(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-outline line-through">
                  {formatIDR(product.compareAtPrice)}
                </span>
              )}
              {pricePerServing && (
                <span className="text-xs font-headline font-bold text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-full">
                  {formatIDR(pricePerServing)} / sajian
                </span>
              )}
            </div>
          </div>

          {/* Supplement Specs vs Gear Specs */}
          {isSupplementOrFood ? (
            <div className="p-4 rounded-md bg-surface-container-low border border-surface-container grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-on-surface-variant text-[11px] font-medium">Serving Size</p>
                <p className="font-headline font-bold text-on-surface">{product.servingSize || '1 Serving'}</p>
              </div>
              <div>
                <p className="text-on-surface-variant text-[11px] font-medium">Servings</p>
                <p className="font-headline font-bold text-on-surface">{product.servingsPerContainer ? `${product.servingsPerContainer} Servings` : '-'}</p>
              </div>
              <div>
                <p className="text-on-surface-variant text-[11px] font-medium">Net Weight / Vol</p>
                <p className="font-headline font-bold text-on-surface">{product.weight || '-'}</p>
              </div>
              <div>
                <p className="text-on-surface-variant text-[11px] font-medium">Varian / Rasa</p>
                <p className="font-headline font-bold text-on-surface truncate">{product.flavor || 'Original'}</p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-md bg-surface-container-low border border-surface-container space-y-2 text-xs">
              <p className="font-headline font-bold text-on-surface uppercase tracking-wider text-[11px]">
                Spesifikasi Produk &amp; Material
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <p className="text-on-surface-variant text-[11px] font-medium">Brand</p>
                  <p className="font-headline font-bold text-on-surface">{product.brand || 'Protein Shack Labs'}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant text-[11px] font-medium">Kapasitas / Berat</p>
                  <p className="font-headline font-bold text-on-surface">{product.weight || '-'}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant text-[11px] font-medium">Varian / Warna</p>
                  <p className="font-headline font-bold text-on-surface truncate">{product.flavor || 'Standard'}</p>
                </div>
              </div>
              {product.specifications && (
                <p className="text-on-surface-variant pt-1 border-t border-surface-container">
                  {product.specifications}
                </p>
              )}
            </div>
          )}

          {/* Macro Nutrition Dashboard if applicable */}
          {(product.protein > 0 || product.calories > 0) && (
            <div className="p-4 rounded-md bg-surface-container-lowest border border-surface-container grid grid-cols-4 gap-2 text-center">
              <div className="p-1.5">
                <p className="text-[10px] text-on-surface-variant font-medium">Protein</p>
                <p className="font-headline font-black text-lg text-primary">{product.protein}g</p>
              </div>
              <div className="p-1.5 border-l border-surface-container">
                <p className="text-[10px] text-on-surface-variant font-medium">Kalori</p>
                <p className="font-headline font-black text-lg text-on-surface">{product.calories}</p>
              </div>
              <div className="p-1.5 border-l border-surface-container">
                <p className="text-[10px] text-on-surface-variant font-medium">Karbo</p>
                <p className="font-headline font-black text-lg text-on-surface">{product.carbs}g</p>
              </div>
              <div className="p-1.5 border-l border-surface-container">
                <p className="text-[10px] text-on-surface-variant font-medium">Gula</p>
                <p className="font-headline font-black text-lg text-primary-container">{product.sugar}g</p>
              </div>
            </div>
          )}

          {/* Goal Collection Tag */}
          {product.goalCollection && (
            <div className="flex items-center gap-2 text-xs">
              <Target className="w-4 h-4 text-primary" />
              <span className="text-on-surface-variant font-medium">Direkomendasikan untuk target:</span>
              <Link
                href={`/products?collection=${encodeURIComponent(product.goalCollection)}`}
                className="font-headline font-bold text-primary hover:underline"
              >
                {product.goalCollection}
              </Link>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider">
              {isSupplementOrFood ? 'Deskripsi & Manfaat' : 'Deskripsi Produk'}
            </h3>
            <p className="text-sm text-on-surface-variant leading-relaxed font-body">
              {product.description}
            </p>
          </div>

          {/* Dietary & Certification Badges */}
          {dietaryTagsList.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {dietaryTagsList.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> {tag}
                </span>
              ))}
            </div>
          )}

          {/* Quantity and Add to Cart Button */}
          <div className="flex items-center gap-4 pt-4 border-t border-surface-container">
            <div className="flex items-center rounded-md bg-surface-container border border-surface-container-high px-3 py-2">
              <button
                onClick={handleDecreaseQuantity}
                className="p-1 text-on-surface-variant hover:text-primary transition-colors"
                aria-label="Kurangi kuantitas"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-headline font-bold text-sm px-4 text-on-surface">
                {quantity}
              </span>
              <button
                onClick={handleIncreaseQuantity}
                className="p-1 text-on-surface-variant hover:text-primary transition-colors"
                aria-label="Tambah kuantitas"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleAddToCart}
              className="flex-1 py-3.5 px-6 rounded-md bg-gradient-to-r from-primary to-primary-container text-on-primary font-headline font-bold text-sm shadow-xl shadow-primary/25 hover:scale-[1.01] transition-all flex items-center justify-center gap-2.5"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Tambah ke Keranjang • {formatIDR(totalPrice)}</span>
            </motion.button>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-surface-container text-xs text-on-surface-variant">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>100% Original & Bebas Kontaminasi</span>
            </div>
            <div className="flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-primary shrink-0" />
              <span>Kemasan Tersegel Aman & Anti-Bocor</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="space-y-6 pt-12 border-t border-surface-container">
          <div className="space-y-1">
            <h2 className="font-headline font-extrabold text-2xl text-on-surface">
              Produk Pendukung Lainnya
            </h2>
            <p className="text-xs text-on-surface-variant">
              Kombinasikan dengan produk ini untuk hasil performa dan regenerasi otot yang maksimal.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
