'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Truck, Bell, Check, Loader2, DollarSign } from 'lucide-react';
import apiClient from '@/services/apiClient';

export default function AdminCartRulesPage() {
  const queryClient = useQueryClient();
  const [freeShipping, setFreeShipping] = useState('150000');
  const [minOrder, setMinOrder] = useState('50000');
  const [announcement, setAnnouncement] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['cart-rules'],
    queryFn: () => apiClient.get('/admin/cart-rules'),
  });

  useEffect(() => {
    if (data?.rules) {
      if (data.rules.free_shipping_threshold) setFreeShipping(data.rules.free_shipping_threshold);
      if (data.rules.min_order_amount) setMinOrder(data.rules.min_order_amount);
      if (data.rules.announcement) setAnnouncement(data.rules.announcement);
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (payload) => apiClient.put('/admin/cart-rules', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart-rules']);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    },
  });

  const handleSave = useCallback((e) => {
    e.preventDefault();
    updateMutation.mutate({
      free_shipping_threshold: freeShipping,
      min_order_amount: minOrder,
      announcement,
    });
  }, [freeShipping, minOrder, announcement, updateMutation]);

  return (
    <div className="bg-surface p-6 sm:p-8 rounded-md border border-surface-container space-y-6 shadow-sm">
      <div>
        <h1 className="font-headline font-black text-2xl text-on-surface">
          Pengaturan Aturan Keranjang & Banner CMS
        </h1>
        <p className="text-xs text-on-surface-variant">
          Atur batas nominal bebas ongkir di keranjang belanja, minimal transaksi belanja, dan teks pengumuman navbar.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-md bg-secondary-container text-on-secondary-container text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-primary" />
          <span>Pengaturan keranjang & banner situs berhasil diperbarui!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
        {/* Free Shipping */}
        <div className="space-y-1">
          <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" />
            <span>Ambang Batas Gratis Ongkir (Free Shipping Threshold)</span>
          </label>
          <div className="relative">
            <span className="text-xs text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 font-bold">
              Rp
            </span>
            <input
              type="number"
              value={freeShipping}
              onChange={(e) => setFreeShipping(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none font-bold"
            />
          </div>
          <p className="text-[11px] text-on-surface-variant">
            Jika subtotal keranjang belanja pelanggan mencapai nilai ini, ongkos kirim otomatis Rp 0 (Gratis Ongkir).
          </p>
        </div>

        {/* Minimum Order */}
        <div className="space-y-1">
          <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-primary" />
            <span>Batas Minimum Belanja per Pesanan</span>
          </label>
          <div className="relative">
            <span className="text-xs text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 font-bold">
              Rp
            </span>
            <input
              type="number"
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none font-bold"
            />
          </div>
          <p className="text-[11px] text-on-surface-variant">
            Pelanggan tidak dapat checkout jika total nilai produk di bawah angka ini.
          </p>
        </div>

        {/* Announcement Bar */}
        <div className="space-y-1">
          <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            <span>Teks Banner Berjalan Navbar (Announcement Bar)</span>
          </label>
          <textarea
            rows={2}
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none font-medium"
            placeholder="Tuliskan pesan banner berjalan di bagian paling atas situs..."
          />
        </div>

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="px-8 py-3 rounded-md bg-primary text-on-primary font-headline font-bold text-xs shadow-md hover:bg-primary-container transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>Simpan Perubahan Aturan Cart</span>
        </button>
      </form>
    </div>
  );
}
