'use client';

import { useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Flame } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { formatIDR } from '@/lib/utils';

export default function ProductCard({ product }) {
  const { addItem } = useCartStore();

  const handleQuickAdd = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1, 'single');
  }, [addItem, product]);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group bg-surface-container-low rounded-md p-5 flex flex-col justify-between relative transition-all duration-300 hover:shadow-soft-cocoa border border-surface-container"
    >
      {/* Top badges (badges remain rounded-full) */}
      <div className="flex items-center justify-between gap-2 z-10 mb-2">
        {product.badgeText ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffdf9b] text-[#553000] font-headline font-extrabold text-[11px] tracking-tight shadow-sm truncate max-w-[200px]">
            {product.badgeText}
          </span>
        ) : product.protein > 0 ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffdf9b] text-[#553000] font-headline font-extrabold text-xs shadow-sm">
            {product.protein}g Protein
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold">
            {product.subCategory || 'Sports Nutrition'}
          </span>
        )}

        {product.isBestSeller && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary text-on-primary text-[10px] font-bold uppercase tracking-wider">
            <Flame className="w-3 h-3 text-accent-gold" /> Best Seller
          </span>
        )}
      </div>

      {/* Product Image */}
      <Link href={`/products/${product.slug}`} className="block relative my-3 overflow-hidden rounded-md bg-surface-container-lowest p-2">
        <div className="aspect-square relative w-full overflow-hidden rounded-md">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="lazy"
          />
        </div>
      </Link>

      {/* Product Info */}
      <div className="space-y-2 mt-2">
        <div className="flex items-center justify-between text-xs text-on-surface-variant font-medium">
          <span className="font-bold text-primary truncate max-w-[140px]">{product.brand || 'Protein Shack'}</span>
          <span className="text-[11px] truncate max-w-[120px]">{product.weight || product.flavor || product.category?.name}</span>
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3 className="font-headline font-bold text-base text-on-surface group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {/* Pricing and Action */}
        <div className="flex items-center justify-between pt-3 border-t border-surface-container">
          <div>
            <span className="text-[10px] text-on-surface-variant block font-medium">
              {product.servingSize ? `${product.servingsPerContainer || ''} Servings` : 'Original'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-headline font-black text-lg text-primary">
                {formatIDR(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-xs text-outline line-through">
                  {formatIDR(product.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleQuickAdd}
            className="rounded-md bg-primary text-on-primary p-2.5 shadow-md hover:bg-primary-container transition-all flex items-center justify-center group-hover:scale-105"
            aria-label={`Beli ${product.name}`}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
