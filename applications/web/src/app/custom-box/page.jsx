'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Dumbbell, Plus, Trash2, ShoppingBag, Sparkles } from 'lucide-react';
import apiClient from '@/services/apiClient';
import { useCartStore } from '@/stores/useCartStore';
import { formatIDR } from '@/lib/utils';

export default function CustomBoxPage() {
  const [boxSize, setBoxSize] = useState(6); // 6 or 12
  const [selectedCookies, setSelectedCookies] = useState([]); // array of product objects
  const { addItem } = useCartStore();

  const { data: prodData } = useQuery({
    queryKey: ['products'],
    queryFn: () => apiClient.get('/products'),
  });

  const products = useMemo(() => prodData?.products || [], [prodData]);

  const handleAddCookieToBox = useCallback((product) => {
    setSelectedCookies((prev) => {
      if (prev.length >= boxSize) return prev;
      return [...prev, product];
    });
  }, [boxSize]);

  const handleRemoveCookieFromBox = useCallback((index) => {
    setSelectedCookies((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      return updated;
    });
  }, []);

  const handleBoxSizeChange = useCallback((newSize) => {
    setBoxSize(newSize);
    setSelectedCookies((prev) => (prev.length > newSize ? prev.slice(0, newSize) : prev));
  }, []);

  // Calculations with useMemo
  const rawSubtotal = useMemo(() => {
    return selectedCookies.reduce((sum, c) => sum + (c.price || 0), 0);
  }, [selectedCookies]);

  const discountRate = useMemo(() => (boxSize === 12 ? 0.15 : 0.08), [boxSize]);
  const discountAmount = useMemo(() => Math.round(rawSubtotal * discountRate), [rawSubtotal, discountRate]);
  const finalBoxPrice = useMemo(() => rawSubtotal - discountAmount, [rawSubtotal, discountAmount]);
  const totalBoxProtein = useMemo(() => {
    return Math.round(selectedCookies.reduce((sum, c) => sum + (c.protein || 0), 0) * 10) / 10;
  }, [selectedCookies]);
  const isBoxFull = useMemo(() => selectedCookies.length === boxSize, [selectedCookies, boxSize]);

  const handleAddBoxToCart = useCallback(() => {
    selectedCookies.forEach((cookie) => {
      addItem(cookie, 1, 'box-bundle');
    });
    setSelectedCookies([]);
  }, [selectedCookies, addItem]);

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> Interactive Bundle Builder
        </div>
        <h1 className="font-headline font-extrabold text-4xl sm:text-5xl text-on-surface tracking-tight">
          Rakit Box & Bundle Nutrisi Pilihanmu
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Pilih kombinasi produk sesuai kebutuhan latihan dan target makronutrisimu. Dapatkan diskon otomatis hingga 15% untuk setiap paket box.
        </p>

        {/* Box Size Toggle */}
        <div className="inline-flex p-1.5 rounded-md bg-surface-container border border-surface-container-highest mt-4">
          <button
            onClick={() => handleBoxSizeChange(6)}
            className={`px-6 py-2.5 rounded-md text-xs font-headline font-bold transition-all ${
              boxSize === 6
                ? 'bg-primary text-on-primary shadow-md'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            6-Pack Box (Hemat 8%)
          </button>
          <button
            onClick={() => handleBoxSizeChange(12)}
            className={`px-6 py-2.5 rounded-md text-xs font-headline font-bold transition-all ${
              boxSize === 12
                ? 'bg-primary text-on-primary shadow-md'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            12-Pack Pro Box (Hemat 15%)
          </button>
        </div>
      </div>

      {/* Visual Box Tray Section */}
      <div className="bg-surface-container-low rounded-md p-6 sm:p-8 border border-surface-container space-y-6 shadow-soft-cocoa">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-surface-container pb-4">
          <div>
            <h2 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
              <span>Baki Kotak Pilihan:</span>
              <span className="text-primary font-black">
                {selectedCookies.length} / {boxSize} Terisi
              </span>
            </h2>
            <p className="text-xs text-on-surface-variant">
              Klik ikon tong sampah pada slot untuk mengganti item.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-gold/20 text-on-surface text-xs font-headline font-bold">
              <Dumbbell className="w-4 h-4 text-primary" />
              <span>Total Protein Box: {totalBoxProtein}g</span>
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
            boxSize === 6 ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'
          }`}
        >
          {[...Array(boxSize)].map((_, idx) => {
            const cookie = selectedCookies[idx];
            return (
              <div
                key={idx}
                className="aspect-square rounded-md border-2 border-dashed border-surface-container-highest p-2 flex flex-col items-center justify-center relative bg-surface-container-lowest/50 overflow-hidden"
              >
                {cookie ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-full h-full relative flex flex-col items-center justify-center"
                  >
                    <Image src={cookie.image} alt={cookie.name} fill className="object-cover rounded-md" />
                    <button
                      onClick={() => handleRemoveCookieFromBox(idx)}
                      className="absolute -top-1 -right-1 p-1 rounded-md bg-error text-white hover:scale-110 transition-transform shadow-md z-10"
                      title="Hapus dari baki"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 bg-on-background/70 text-white text-[9px] font-bold p-1 text-center truncate rounded-b-md">
                      {cookie.name}
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center space-y-1 text-on-surface-variant/40">
                    <Plus className="w-6 h-6 mx-auto stroke-[1.5]" />
                    <span className="text-[10px] font-bold block">Slot #{idx + 1}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Box Tray Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-surface-container">
          <div className="text-sm">
            <span className="text-on-surface-variant">Harga Paket Box: </span>
            <span className="font-headline font-black text-xl text-primary">
              {formatIDR(finalBoxPrice)}
            </span>
            {discountAmount > 0 && (
              <span className="text-xs text-outline line-through ml-2">
                {formatIDR(rawSubtotal)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddBoxToCart}
            disabled={!isBoxFull}
            className="w-full sm:w-auto px-8 py-3.5 rounded-md bg-primary text-on-primary font-headline font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-container transition-all disabled:opacity-50 disabled:pointer-events-none shadow-md"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {isBoxFull ? 'Masukkan Box ke Keranjang' : `Pilih ${boxSize - selectedCookies.length} Item Lagi`}
            </span>
          </button>
        </div>
      </div>

      {/* Flavor Selection Grid */}
      <div className="space-y-6">
        <div>
          <h2 className="font-headline font-bold text-2xl text-on-surface">
            Pilih Produk untuk Dimasukkan ke Box
          </h2>
          <p className="text-xs text-on-surface-variant">
            Pilih varian rasa cookies atau snack protein favorit Anda.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {products.map((p) => {
            const countInBox = selectedCookies.filter((c) => c.id === p.id).length;
            return (
              <div
                key={p.id}
                className="bg-surface-container-low p-3 rounded-md border border-surface-container flex flex-col justify-between space-y-2 hover:shadow-soft-cocoa transition-all"
              >
                <div className="aspect-square relative rounded-md overflow-hidden bg-surface-container-lowest">
                  <Image src={p.image} alt={p.name} fill className="object-cover" />
                  {countInBox > 0 && (
                    <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-primary text-on-primary font-bold text-xs flex items-center justify-center shadow-md">
                      {countInBox}
                    </div>
                  )}
                </div>

                <div className="space-y-0.5">
                  <h3 className="font-headline font-bold text-xs text-on-surface line-clamp-1">{p.name}</h3>
                  <p className="text-[10px] text-primary font-bold">{formatIDR(p.price)}</p>
                </div>

                <button
                  onClick={() => handleAddCookieToBox(p)}
                  disabled={isBoxFull}
                  className="w-full py-2 rounded-md bg-surface-container hover:bg-primary hover:text-on-primary font-headline font-bold text-xs transition-colors flex items-center justify-center gap-1 disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
