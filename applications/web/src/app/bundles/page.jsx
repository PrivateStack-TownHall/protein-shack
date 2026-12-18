'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Dumbbell, Plus, Trash2, ShoppingBag, Sparkles, Info } from 'lucide-react';
import apiClient from '@/services/apiClient';
import { useCartStore } from '@/stores/useCartStore';
import { formatIDR } from '@/lib/utils';

export default function BundlesPage() {
  const [stackSize, setStackSize] = useState(3); // 3 (Starter Stack 8%) or 5 (Pro Stack 15%)
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const { addItem } = useCartStore();

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.get('/categories'),
  });

  const { data: prodData, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => apiClient.get('/products'),
  });

  const categories = useMemo(() => catData?.categories || [], [catData]);
  const allProducts = useMemo(() => prodData?.products || [], [prodData]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return allProducts;
    return allProducts.filter((p) => p.category?.slug === selectedCategory);
  }, [allProducts, selectedCategory]);

  const handleAddItemToStack = useCallback(
    (product) => {
      setSelectedItems((prev) => {
        if (prev.length >= stackSize) return prev;
        return [...prev, product];
      });
    },
    [stackSize]
  );

  const handleRemoveItemFromStack = useCallback((index) => {
    setSelectedItems((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      return updated;
    });
  }, []);

  const handleStackSizeChange = useCallback((newSize) => {
    setStackSize(newSize);
    setSelectedItems((prev) => (prev.length > newSize ? prev.slice(0, newSize) : prev));
  }, []);

  const rawSubtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + (item.price || 0), 0),
    [selectedItems]
  );
  const discountRate = useMemo(() => (stackSize === 5 ? 0.15 : 0.08), [stackSize]);
  const discountAmount = useMemo(
    () => Math.round(rawSubtotal * discountRate),
    [rawSubtotal, discountRate]
  );
  const finalStackPrice = useMemo(
    () => Math.max(0, rawSubtotal - discountAmount),
    [rawSubtotal, discountAmount]
  );
  const totalStackProtein = useMemo(
    () => Math.round(selectedItems.reduce((sum, item) => sum + (item.protein || 0), 0) * 10) / 10,
    [selectedItems]
  );
  const isStackFull = useMemo(
    () => selectedItems.length === stackSize,
    [selectedItems.length, stackSize]
  );

  const handleAddStackToCart = useCallback(() => {
    const packType = stackSize === 5 ? 'bundle-5' : 'bundle-3';
    selectedItems.forEach((product) => {
      addItem(product, 1, packType);
    });
    setSelectedItems([]);
  }, [selectedItems, stackSize, addItem]);

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> Fitness Stack Builder
        </div>
        <h1 className="font-headline font-extrabold text-4xl sm:text-5xl text-on-surface tracking-tight">
          Rakit Fitness Stack Pilihanmu
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Kombinasikan suplemen, camilan protein, elektrolit, dan gear gym favoritmu (produk yang sama boleh dipilih lebih dari 1x) untuk menikmati diskon otomatis hingga 15%.
        </p>

        {/* Stack Size Toggle */}
        <div className="inline-flex p-1.5 rounded-md bg-surface-container border border-surface-container-highest mt-4">
          <button
            type="button"
            onClick={() => handleStackSizeChange(3)}
            className={`px-6 py-2.5 rounded-md text-xs font-headline font-bold transition-all ${
              stackSize === 3
                ? 'bg-primary text-on-primary shadow-md'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            Starter Stack (3 Item • Hemat 8%)
          </button>
          <button
            type="button"
            onClick={() => handleStackSizeChange(5)}
            className={`px-6 py-2.5 rounded-md text-xs font-headline font-bold transition-all ${
              stackSize === 5
                ? 'bg-primary text-on-primary shadow-md'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            Pro Stack (5 Item • Hemat 15%)
          </button>
        </div>
      </div>

      {/* Visual Stack Tray Section */}
      <div className="bg-surface-container-low rounded-md p-6 sm:p-8 border border-surface-container space-y-6 shadow-soft-cocoa">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-surface-container pb-4">
          <div>
            <h2 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
              <span>Slot Stack Latihan:</span>
              <span className="text-primary font-black">
                {selectedItems.length} / {stackSize} Terisi
              </span>
            </h2>
            <p className="text-xs text-on-surface-variant">
              Klik ikon hapus pada slot untuk menukar item stack.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-gold/20 text-on-surface text-xs font-headline font-bold">
              <Dumbbell className="w-4 h-4 text-primary" />
              <span>Total Protein / Sajian: {totalStackProtein}g</span>
            </div>
            {discountAmount > 0 && (
              <span className="text-xs font-bold text-primary px-3 py-1 rounded-full bg-primary/10">
                Hemat {formatIDR(discountAmount)}
              </span>
            )}
          </div>
        </div>

        {/* Grid Slots */}
        <div
          className={`grid gap-4 ${
            stackSize === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
          }`}
        >
          {[...Array(stackSize)].map((_, idx) => {
            const item = selectedItems[idx];
            return (
              <div
                key={idx}
                className="aspect-square rounded-md border-2 border-dashed border-surface-container-highest p-2 flex flex-col items-center justify-center relative bg-surface-container-lowest/50 overflow-hidden"
              >
                {item ? (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-full h-full relative flex flex-col items-center justify-center"
                  >
                    <Image src={item.image} alt={item.name} fill className="object-cover rounded-md" />
                    <button
                      type="button"
                      onClick={() => handleRemoveItemFromStack(idx)}
                      className="absolute top-1 right-1 p-1.5 rounded-md bg-error text-white hover:scale-110 transition-transform shadow-md z-10"
                      title="Hapus dari stack"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 bg-on-background/75 text-white text-[10px] font-bold p-1.5 text-center truncate rounded-b-md">
                      {item.name}
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center space-y-1 text-on-surface-variant/40">
                    <Plus className="w-6 h-6 mx-auto stroke-[1.5]" />
                    <span className="text-[11px] font-bold block">Slot #{idx + 1}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Non-stacking info */}
        <div className="flex items-start gap-2 text-[11px] text-on-surface-variant bg-surface-container/60 p-3 rounded-md">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>
            Diskon Fitness Stack tidak dapat digabung dengan kode voucher. Saat checkout, sistem otomatis memilih 1 potongan terbesar yang paling menguntungkan Anda.
          </span>
        </div>

        {/* Stack Tray Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-surface-container">
          <div className="text-sm">
            <span className="text-on-surface-variant">Harga Fitness Stack: </span>
            <span className="font-headline font-black text-xl text-primary">
              {formatIDR(finalStackPrice)}
            </span>
            {discountAmount > 0 && (
              <span className="text-xs text-outline line-through ml-2">
                {formatIDR(rawSubtotal)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddStackToCart}
            disabled={!isStackFull}
            className="w-full sm:w-auto px-8 py-3.5 rounded-md bg-primary text-on-primary font-headline font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-container transition-all disabled:opacity-50 disabled:pointer-events-none shadow-md"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {isStackFull
                ? 'Masukkan Stack ke Keranjang'
                : `Pilih ${stackSize - selectedItems.length} Produk Lagi`}
            </span>
          </button>
        </div>
      </div>

      {/* Product Selection Grid with Category Pills */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-headline font-bold text-2xl text-on-surface">
              Pilih Produk untuk Stack Anda
            </h2>
            <p className="text-xs text-on-surface-variant">
              Campur produk lintas kategori—misalnya Whey Isolate + Creatine + Shaker—sesuai jadwal latihanmu.
            </p>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-md text-xs font-headline font-bold shrink-0 transition-all ${
              selectedCategory === 'all'
                ? 'bg-primary text-on-primary shadow-md'
                : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
            }`}
          >
            Semua Produk ({allProducts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-md text-xs font-headline font-bold shrink-0 transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-56 rounded-md bg-surface-container animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {filteredProducts.map((p) => {
              const countInStack = selectedItems.filter((c) => c.id === p.id).length;
              return (
                <div
                  key={p.id}
                  className="bg-surface-container-low p-3 rounded-md border border-surface-container flex flex-col justify-between space-y-2 hover:shadow-soft-cocoa transition-all"
                >
                  <div className="aspect-square relative rounded-md overflow-hidden bg-surface-container-lowest">
                    <Image src={p.image} alt={p.name} fill className="object-cover" />
                    {countInStack > 0 && (
                      <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-primary text-on-primary font-bold text-xs flex items-center justify-center shadow-md">
                        {countInStack}
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] font-semibold text-on-surface-variant block truncate">
                      {p.category?.name || p.subCategory || 'Fitness'}
                    </span>
                    <h3 className="font-headline font-bold text-xs text-on-surface line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-primary font-bold">{formatIDR(p.price)}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddItemToStack(p)}
                    disabled={isStackFull}
                    className="w-full py-2 rounded-md bg-surface-container hover:bg-primary hover:text-on-primary font-headline font-bold text-xs transition-colors flex items-center justify-center gap-1 disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
