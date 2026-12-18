'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, Trash2, Plus, Minus, Tag, ArrowLeft } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { formatIDR } from '@/lib/utils';
import apiClient from '@/services/apiClient';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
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
  const discount = pricing.activeDiscount.amount;
  const totalProtein = useMemo(() => getTotalProtein(), [items, getTotalProtein]);
  const totalItemCount = useMemo(() => getTotalItemCount(), [items, getTotalItemCount]);
  const finalTotal = pricing.total;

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

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 px-4 space-y-4">
        <div className="w-20 h-20 rounded-md bg-surface-container mx-auto flex items-center justify-center text-on-surface-variant">
          <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
        </div>
        <h1 className="font-headline font-bold text-2xl text-on-surface">Keranjang Belanja Kosong</h1>
        <p className="text-xs text-on-surface-variant">
          Belum ada produk nutrisi atau gear latihan di keranjang Anda. Jelajahi katalog kami dan pilih produk favoritmu!
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary font-bold text-xs shadow-md"
        >
          <ArrowLeft className="w-4 h-4" /> Eksplor Katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-surface-container pb-6">
        <div>
          <h1 className="font-headline font-extrabold text-3xl sm:text-4xl text-on-surface">
            Keranjang Belanja Anda
          </h1>
          <p className="text-xs text-on-surface-variant font-medium mt-1">
            Total {totalItemCount} item • Total {totalProtein}g Protein Terkumpul
          </p>
        </div>

        <button
          onClick={clearCart}
          className="text-xs text-error font-bold hover:underline"
        >
          Kosongkan Keranjang
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4 divide-y divide-surface-container bg-surface-container-low p-6 rounded-md border border-surface-container">
          {pricing.evaluatedItems.map((item) => (
            <div key={`${item.productId}-${item.packType}`} className="pt-4 first:pt-0 flex gap-4 sm:gap-6 items-center">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden bg-surface-container-lowest shrink-0 border border-surface-container">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.slug}`}>
                  <h3 className="font-headline font-bold text-base text-on-surface hover:text-primary transition-colors truncate">
                    {item.name}
                  </h3>
                </Link>

                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-secondary-container text-on-secondary-container">
                    {item.effectivePackType}
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {formatIDR(item.finalUnitPrice)}
                  </span>
                  {item.discountRate > 0 && (
                    <span className="text-[11px] text-outline line-through">
                      {formatIDR(item.unitPrice)}
                    </span>
                  )}
                  {item.proteinPerUnit > 0 && (
                    <span className="text-xs text-on-surface-variant">
                      ({item.proteinPerUnit * item.quantity}g Protein)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center rounded-md bg-surface-container border border-surface-container-high px-2 py-1">
                    <button
                      onClick={() => handleDecreaseQuantity(item.productId, item.packType, item.quantity)}
                      className="p-1 text-on-surface-variant hover:text-primary transition-colors"
                      aria-label="Decrease"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-headline font-bold text-xs px-3 text-on-surface">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleIncreaseQuantity(item.productId, item.packType, item.quantity)}
                      className="p-1 text-on-surface-variant hover:text-primary transition-colors"
                      aria-label="Increase"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleRemoveItem(item.productId, item.packType)}
                    className="text-xs text-error font-medium hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="font-headline font-black text-base text-on-surface">
                  {formatIDR(item.lineSubtotal)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary & Checkout Card */}
        <div className="lg:col-span-4 bg-surface-container-low p-6 rounded-md border border-surface-container space-y-6 shadow-sm">
          <h2 className="font-headline font-bold text-lg text-on-surface border-b border-surface-container pb-3">
            Ringkasan Belanja
          </h2>

          {/* Promo Form */}
          {voucher ? (
            <div className="flex items-center justify-between p-3 rounded-md bg-accent-gold/20 border border-accent-gold/40 text-xs">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary" />
                <span className="font-bold">{voucher.code}</span>
                <span className="text-primary font-semibold">(-{formatIDR(discount)})</span>
              </div>
              <button onClick={removeVoucher} className="text-xs text-error font-bold hover:underline">
                Hapus
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Kode Promo"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="flex-1 text-xs px-3 py-2.5 rounded-md border border-surface-container-highest bg-surface-container-lowest focus:outline-none focus:border-primary font-headline"
                />
                <button
                  type="submit"
                  disabled={promoLoading}
                  className="px-4 py-2.5 rounded-md bg-secondary-container hover:bg-secondary-container/80 text-on-secondary-container font-headline font-bold text-xs transition-colors disabled:opacity-50"
                >
                  {promoLoading ? '...' : 'Gunakan'}
                </button>
              </div>
              {promoError && <p className="text-[11px] text-error font-medium">{promoError}</p>}
            </form>
          )}

          {/* Stack Threshold / Non-Stacking / Min Order Notices */}
          {((pricing.qty3 > 0 && pricing.qty3 < 3) || (pricing.qty5 > 0 && pricing.qty5 < 5)) && (
            <p className="text-[11px] text-on-surface-variant bg-surface-container p-3 rounded-md">
              {pricing.qty3 > 0 && pricing.qty3 < 3
                ? `Tambah ${3 - pricing.qty3} item Starter Stack lagi untuk mengaktifkan diskon 8% (saat ini dihitung harga normal).`
                : `Tambah ${5 - pricing.qty5} item Pro Stack lagi untuk mengaktifkan diskon 15% (saat ini dihitung harga normal).`}
            </p>
          )}

          {pricing.bundleDiscount > 0 && pricing.voucherDiscount > 0 && (
            <p className="text-[11px] text-primary bg-secondary-container/60 p-3 rounded-md font-medium">
              Diskon Fitness Stack dan voucher tidak dapat digabung — sistem otomatis memilih diskon terbesar ({pricing.activeDiscount.label}).
            </p>
          )}

          {!pricing.meetsMinOrder && (
            <p className="text-[11px] text-error bg-error-container/40 p-3 rounded-md font-semibold">
              Minimal belanja adalah {formatIDR(pricing.minOrderAmount)}. Tambah {formatIDR(pricing.minOrderAmount - subtotal)} lagi untuk melanjutkan checkout.
            </p>
          )}

          {/* Breakdown */}
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-on-surface-variant">
              <span>Subtotal Produk</span>
              <span>{formatIDR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-primary font-semibold">
                <span>{pricing.activeDiscount.label || 'Diskon'}</span>
                <span>-{formatIDR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-on-surface-variant">
              <span>Estimasi Ongkir (Min. Gratis {formatIDR(pricing.freeShippingThreshold)})</span>
              <span>{pricing.isFreeShipping ? 'GRATIS' : formatIDR(pricing.shippingCost)}</span>
            </div>
            <div className="flex justify-between text-base font-headline font-black text-on-surface pt-3 border-t border-surface-container">
              <span>Total Pembayaran</span>
              <span className="text-primary">{formatIDR(finalTotal)}</span>
            </div>
          </div>

          {pricing.meetsMinOrder ? (
            <Link
              href="/checkout"
              className="w-full py-4 rounded-md bg-gradient-to-r from-primary to-primary-container text-on-primary font-headline font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-primary/25 hover:scale-[1.01] transition-all"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="w-full py-4 rounded-md bg-surface-container-highest text-on-surface-variant font-headline font-bold text-sm flex items-center justify-center gap-2 opacity-60 cursor-not-allowed"
            >
              <span>Belum Memenuhi Min. Belanja</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
