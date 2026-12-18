'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  ShoppingBag, 
  ArrowLeft, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { formatIDR } from '@/lib/utils';

const checkoutSchema = z.object({
  recipientName: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
  recipientEmail: z.string().email('Format email tidak valid'),
  recipientPhone: z.string().min(8, 'Nomor telepon/WA minimal 8 digit'),
  shippingAddress: z.string().min(10, 'Alamat lengkap jalan/nomor rumah minimal 10 karakter'),
  district: z.string().optional(),
  city: z.string().min(2, 'Kota/Kabupaten wajib diisi'),
  province: z.string().optional(),
  postalCode: z.string().min(4, 'Kode pos minimal 4 digit'),
  courierName: z.string().default('JNE Regular'),
  notes: z.string().optional(),
});

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, voucher, rules, getPricingSummary, clearCart } = useCartStore();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const pricing = useMemo(() => getPricingSummary(), [items, voucher, rules, getPricingSummary]);
  const subtotal = pricing.rawSubtotal;
  const discount = pricing.activeDiscount.amount;
  const shippingCost = pricing.shippingCost;
  const finalTotal = pricing.total;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      recipientName: user?.name || '',
      recipientEmail: user?.email || '',
      recipientPhone: user?.phone || '',
      shippingAddress: '',
      district: '',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12190',
      courierName: 'JNE Regular',
      notes: '',
    },
  });

  const onSubmit = useCallback(async (formData) => {
    if (items.length === 0) {
      setErrorMessage('Keranjang belanja kosong.');
      return;
    }

    if (!pricing.meetsMinOrder) {
      setErrorMessage(`Minimal belanja adalah ${formatIDR(pricing.minOrderAmount)}.`);
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const payload = {
        ...formData,
        userId: user?.id || null,
        voucherCode: voucher?.code || null,
        items: items.map((i) => ({
          productId: i.productId || i.id,
          name: i.name || i.productName,
          price: i.unitPrice || i.price || i.finalPrice,
          quantity: i.quantity || 1,
          image: i.image || i.imageUrl,
          packType: i.packType || 'single',
        })),
      };

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        clearCart();
        router.push(`/tracking/${data.trackingToken}`);
      } else {
        throw new Error(data.error || 'Gagal memproses pesanan.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setLoading(false);
    }
  }, [items, pricing.meetsMinOrder, pricing.minOrderAmount, user, voucher, clearCart, router]);

  return (
    <div className="min-h-screen bg-surface py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary mb-2 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Keranjang
          </button>
          <h1 className="text-3xl font-extrabold font-headline text-on-surface">
            Checkout & Pembayaran
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {user ? `Checkout sebagai Member (${user.email})` : 'Guest Checkout instan tanpa perlu registrasi password.'}
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Address Snapshot */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white rounded-md p-6 sm:p-8 shadow-sm border border-outline-variant/30 space-y-6">
              <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
                <h3 className="text-lg font-bold font-headline text-on-surface flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary" /> Alamat Pengiriman (Address Snapshot)
                </h3>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-surface-container font-semibold text-on-surface-variant">
                  Terkunci di Transaksi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-on-surface block mb-1">Nama Lengkap Penerima *</label>
                  <input
                    type="text"
                    {...register('recipientName')}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    placeholder="Contoh: Riko Hendrawan"
                  />
                  {errors.recipientName && <p className="text-red-500 mt-1">{errors.recipientName.message}</p>}
                </div>

                <div>
                  <label className="font-bold text-on-surface block mb-1">Nomor WhatsApp/Telepon *</label>
                  <input
                    type="tel"
                    {...register('recipientPhone')}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    placeholder="081234567890"
                  />
                  {errors.recipientPhone && <p className="text-red-500 mt-1">{errors.recipientPhone.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-on-surface block mb-1">Alamat Email (Untuk Notifikasi & Invoice) *</label>
                  <input
                    type="email"
                    {...register('recipientEmail')}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    placeholder="nama@email.com"
                  />
                  {errors.recipientEmail && <p className="text-red-500 mt-1">{errors.recipientEmail.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-on-surface block mb-1">Alamat Lengkap (Nama Jalan, No. Rumah, RT/RW) *</label>
                  <textarea
                    rows={2}
                    {...register('shippingAddress')}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    placeholder="Jl. Senopati No. 88"
                  />
                  {errors.shippingAddress && <p className="text-red-500 mt-1">{errors.shippingAddress.message}</p>}
                </div>

                <div>
                  <label className="font-bold text-on-surface block mb-1">Kota / Kabupaten *</label>
                  <input
                    type="text"
                    {...register('city')}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    placeholder="Jakarta Selatan"
                  />
                  {errors.city && <p className="text-red-500 mt-1">{errors.city.message}</p>}
                </div>

                <div>
                  <label className="font-bold text-on-surface block mb-1">Kode Pos *</label>
                  <input
                    type="text"
                    {...register('postalCode')}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    placeholder="12190"
                  />
                  {errors.postalCode && <p className="text-red-500 mt-1">{errors.postalCode.message}</p>}
                </div>
              </div>
            </div>

            {/* Courier Selection */}
            <div className="bg-white rounded-md p-6 sm:p-8 shadow-sm border border-outline-variant/30 space-y-4">
              <h3 className="text-base font-bold font-headline text-on-surface flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" /> Opsi Ekspedisi Kurir
              </h3>
              <div className="p-4 rounded-md border border-primary ring-2 ring-primary/20 bg-primary/5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-sm text-on-surface">JNE Regular (1-2 Hari Kerja)</p>
                  <p className="text-on-surface-variant">Layanan pengiriman standar aman dengan proteksi paket</p>
                </div>
                <span className="font-bold text-primary">
                  {shippingCost === 0 ? 'GRATIS' : `Rp ${shippingCost.toLocaleString('id-ID')}`}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-md p-6 sm:p-8 shadow-sm border border-outline-variant/30 space-y-6 sticky top-6">
              <h3 className="text-lg font-bold font-headline text-on-surface flex items-center gap-2 border-b border-outline-variant/20 pb-4">
                <ShoppingBag className="w-5 h-5 text-primary" /> Ringkasan Pembayaran
              </h3>

              <div className="divide-y divide-outline-variant/20 max-h-60 overflow-y-auto">
                {pricing.evaluatedItems.map((item) => (
                  <div key={`${item.productId || item.id}-${item.packType}`} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-on-surface">{item.name || item.productName}</p>
                      <p className="text-on-surface-variant">
                        Jumlah: {item.quantity} • {item.effectivePackType}
                      </p>
                    </div>
                    <p className="font-bold text-on-surface">
                      Rp {item.rawLineSubtotal.toLocaleString('id-ID')}
                    </p>
                  </div>
                ))}
              </div>

              {!pricing.meetsMinOrder && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  Minimal belanja toko adalah Rp {pricing.minOrderAmount.toLocaleString('id-ID')}.
                </div>
              )}

              <div className="space-y-2 text-xs pt-4 border-t border-outline-variant/20">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Subtotal Produk:</span>
                  <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-primary font-semibold">
                    <span>{pricing.activeDiscount.label || 'Diskon'}:</span>
                    <span>-Rp {discount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between text-on-surface-variant">
                  <span>Ongkos Kirim:</span>
                  <span>{shippingCost === 0 ? 'Gratis Ongkir' : `Rp ${shippingCost.toLocaleString('id-ID')}`}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-on-surface pt-3 border-t border-outline-variant/20">
                  <span>Total Tagihan:</span>
                  <span className="text-primary">Rp {finalTotal.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !pricing.meetsMinOrder}
                className="w-full py-4 rounded-md bg-primary hover:bg-primary-dark text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Memproses Pesanan...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>Bayar Sekarang (Rp {finalTotal.toLocaleString('id-ID')})</span>
                  </>
                )}
              </button>

              <div className="text-[11px] text-center text-on-surface-variant space-y-1">
                <p>🔒 Transaksi aman terenkripsi SSL 256-bit.</p>
                <p>Mendukung QRIS (GoPay, OVO, Dana), Virtual Account BCA/Mandiri, & Transfer Bank.</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
