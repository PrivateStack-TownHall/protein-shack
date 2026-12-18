'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Sparkles, Dumbbell, Tag } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { formatIDR } from '@/lib/utils';
import apiClient from '@/services/apiClient';

export default function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    getTotalProtein,
    getTotalItemCount,
    getPricingSummary,
    voucher,
    rules,
    applyVoucher,
    removeVoucher,
  } = useCartStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');

  const pricing = useMemo(() => getPricingSummary(), [items, voucher, rules, getPricingSummary]);
  const subtotal = pricing.rawSubtotal;
  const totalProtein = useMemo(() => getTotalProtein(), [items, getTotalProtein]);
  const totalItemCount = useMemo(() => getTotalItemCount(), [items, getTotalItemCount]);
  const discount = pricing.activeDiscount.amount;
  const finalTotal = pricing.total;
  const freeShippingThreshold = pricing.freeShippingThreshold;
  const progressToFreeShipping = useMemo(() => {
    if (freeShippingThreshold <= 0) return 100;
    return Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  }, [subtotal, freeShippingThreshold]);

  const handleApplyPromo = useCallback(async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    setPromoLoading(true);
    setPromoError('');

    try {
      const res = await apiClient.post('/vouchers/apply', {
        code: promoInput.trim().toUpperCase(),
        subtotal,
      });

      if (res.success) {
        applyVoucher(res.voucher);
        setPromoInput('');
      }
    } catch (err) {
      setPromoError(err.message || 'Kode voucher tidak valid.');
    } finally {
      setPromoLoading(false);
    }
  }, [promoInput, subtotal, applyVoucher]);

  const handleDecreaseQuantity = useCallback((productId, packType, currentQty) => {
    updateQuantity(productId, packType, currentQty - 1);
  }, [updateQuantity]);

  const handleIncreaseQuantity = useCallback((productId, packType, currentQty) => {
    updateQuantity(productId, packType, currentQty + 1);
  }, [updateQuantity]);

  const handleRemoveItem = useCallback((productId, packType) => {
    removeItem(productId, packType);
  }, [removeItem]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-on-background/60 backdrop-blur-sm z-50 transition-opacity"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-surface shadow-2xl z-50 flex flex-col justify-between overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-surface-container flex items-center justify-between bg-surface-container-low/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-md bg-primary text-on-primary">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-headline font-bold text-lg text-on-surface">Your Protein Basket</h2>
                  <p className="text-xs text-on-surface-variant font-medium">
                    {totalItemCount} item dipilih
                  </p>
                </div>
              </div>
              <button
                onClick={closeDrawer}
                className="p-2 rounded-md hover:bg-surface-container transition-colors text-on-surface-variant"
                aria-label="Tutup keranjang"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Protein Accumulator Bar */}
            <div className="bg-gradient-to-r from-primary-container/20 to-accent-gold/20 px-6 py-3 border-b border-surface-container flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-on-surface font-semibold">
                <Dumbbell className="w-4 h-4 text-primary" />
                <span>Total Kandungan Protein:</span>
              </div>
              <span className="font-headline font-black text-sm text-primary px-2.5 py-0.5 rounded-full bg-white/80 shadow-sm">
                {totalProtein}g Protein
              </span>
            </div>

            {/* Free Shipping Tracker */}
            <div className="px-6 py-3 bg-surface-container-low/30 border-b border-surface-container">
              <div className="flex items-center justify-between text-[11px] font-medium text-on-surface-variant mb-1.5">
                {subtotal >= freeShippingThreshold ? (
                  <span className="text-primary font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-accent-gold" /> Selamat! Anda mendapatkan Bebas Ongkir!
                  </span>
                ) : (
                  <span>
                    Tambah <span className="font-bold text-primary">{formatIDR(freeShippingThreshold - subtotal)}</span> lagi untuk Bebas Ongkir!
                  </span>
                )}
                <span>{progressToFreeShipping}%</span>
              </div>
              <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500 rounded-full"
                  style={{ width: `${progressToFreeShipping}%` }}
                />
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-surface-container">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-16">
                  <div className="w-20 h-20 rounded-md bg-surface-container flex items-center justify-center text-on-surface-variant">
                    <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-headline font-bold text-lg text-on-surface">Keranjang Masih Kosong</h3>
                    <p className="text-xs text-on-surface-variant max-w-[240px]">
                      Pilih suplemen atau camilan protein favoritmu untuk mendukung latihan hari ini!
                    </p>
                  </div>
                  <button
                    onClick={closeDrawer}
                    className="mt-2 text-xs font-bold px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-container transition-all"
                  >
                    Eksplor Katalog Produk
                  </button>
                </div>
              ) : (
                pricing.evaluatedItems.map((item) => (
                  <div key={`${item.productId || item.id}-${item.packType}`} className="pt-4 first:pt-0 flex gap-4 items-center">
                    <div className="relative w-16 h-16 rounded-md overflow-hidden bg-surface-container-lowest shrink-0 border border-surface-container">
                      <Image src={item.image || item.imageUrl} alt={item.name} fill className="object-cover" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-headline font-bold text-sm text-on-surface truncate">
                        {item.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-container">
                          {item.effectivePackType}
                        </span>
                        <span className="text-xs font-bold text-primary">
                          {formatIDR(item.finalUnitPrice)}
                        </span>
                        {item.discountRate > 0 && (
                          <span className="text-[10px] text-outline line-through">
                            {formatIDR(item.unitPrice)}
                          </span>
                        )}
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center rounded-md bg-surface-container border border-surface-container-high px-2 py-1">
                          <button
                            onClick={() => handleDecreaseQuantity(item.productId || item.id, item.packType, item.quantity)}
                            className="p-1 text-on-surface-variant hover:text-primary transition-colors"
                            aria-label="Decrease"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-headline font-bold text-xs px-2.5 text-on-surface">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleIncreaseQuantity(item.productId || item.id, item.packType, item.quantity)}
                            className="p-1 text-on-surface-variant hover:text-primary transition-colors"
                            aria-label="Increase"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => handleRemoveItem(item.productId || item.id, item.packType)}
                          className="text-on-surface-variant hover:text-error transition-colors p-1"
                          title="Hapus produk"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Bottom Checkout Section */}
            {items.length > 0 && (
              <div className="p-6 bg-surface-container-low/70 border-t border-surface-container space-y-4">
                {/* Promo Code Form */}
                {voucher ? (
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-accent-gold/20 border border-accent-gold/40 text-xs text-on-surface">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-primary" />
                      <span className="font-bold">{voucher.code}</span>
                      <span className="text-primary font-semibold">(-{formatIDR(discount)})</span>
                    </div>
                    <button
                      onClick={removeVoucher}
                      className="text-xs text-error font-bold hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Kode Promo (cth: GAINS20)"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 text-xs px-3 py-2 rounded-md border border-surface-container-highest bg-surface-container-lowest focus:outline-none focus:border-primary font-headline"
                    />
                    <button
                      type="submit"
                      disabled={promoLoading}
                      className="px-4 py-2 rounded-md bg-secondary-container hover:bg-secondary-container/80 text-on-secondary-container font-headline font-bold text-xs transition-colors disabled:opacity-50"
                    >
                      {promoLoading ? 'Cek...' : 'Pakai'}
                    </button>
                  </form>
                )}
                {promoError && <p className="text-[11px] text-error font-medium">{promoError}</p>}

                {/* Stack Threshold & Non-Stacking Notices */}
                {((pricing.qty3 > 0 && pricing.qty3 < 3) || (pricing.qty5 > 0 && pricing.qty5 < 5)) && (
                  <p className="text-[11px] text-on-surface-variant bg-surface-container p-2 rounded-md">
                    {pricing.qty3 > 0 && pricing.qty3 < 3
                      ? `Tambah ${3 - pricing.qty3} item Starter Stack lagi untuk mengaktifkan diskon 8% (saat ini dihitung harga normal).`
                      : `Tambah ${5 - pricing.qty5} item Pro Stack lagi untuk mengaktifkan diskon 15% (saat ini dihitung harga normal).`}
                  </p>
                )}

                {pricing.bundleDiscount > 0 && pricing.voucherDiscount > 0 && (
                  <p className="text-[11px] text-primary bg-secondary-container/60 p-2 rounded-md font-medium">
                    Diskon stack &amp; voucher tidak dapat digabung — diskon terbesar ({pricing.activeDiscount.label}) diterapkan otomatis.
                  </p>
                )}

                {!pricing.meetsMinOrder && (
                  <p className="text-[11px] text-error bg-error-container/40 p-2 rounded-md font-semibold">
                    Minimal belanja {formatIDR(pricing.minOrderAmount)} (kurang {formatIDR(pricing.minOrderAmount - subtotal)}).
                  </p>
                )}

                {/* Subtotal Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Subtotal</span>
                    <span>{formatIDR(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-primary font-semibold">
                      <span>{pricing.activeDiscount.label || 'Diskon'}</span>
                      <span>-{formatIDR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Estimasi Ongkir</span>
                    <span>{pricing.isFreeShipping ? 'GRATIS' : formatIDR(pricing.shippingCost)}</span>
                  </div>
                  <div className="flex justify-between text-base font-headline font-black text-on-surface pt-2 border-t border-surface-container">
                    <span>Total Pembayaran</span>
                    <span className="text-primary">{formatIDR(finalTotal)}</span>
                  </div>
                </div>

                {/* Checkout CTA */}
                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="w-full py-4 rounded-md bg-gradient-to-r from-primary to-primary-container text-on-primary font-headline font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-primary/25 hover:scale-[1.01] active:scale-[0.99] transition-all"
                >
                  <span>Lanjut ke Pembayaran</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
