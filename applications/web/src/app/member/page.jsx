'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Package, Award, ArrowRight, Dumbbell } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/services/apiClient';
import { formatIDR } from '@/lib/utils';

export default function MemberDashboardPage() {
  const { user } = useAuthStore();

  const { data } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => apiClient.get('/orders/my'),
  });

  const orders = data?.orders || [];
  const latestOrder = orders[0];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-md p-8 shadow-soft-cocoa space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-accent-gold">
          Protein Shack Member Portal
        </span>
        <h1 className="font-headline font-black text-3xl text-white">
          Selamat Datang, {user?.name}!
        </h1>
        <p className="text-xs text-[#ffe3d1] max-w-lg leading-relaxed">
          Nikmati kemudahan pelacakan pengiriman suplemen pesanan Anda, simpan alamat pengiriman, dan diskon member otomatis.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-surface-container-low p-6 rounded-md border border-surface-container space-y-2">
          <Package className="w-6 h-6 text-primary" />
          <p className="text-xs text-on-surface-variant font-medium">Total Pesanan</p>
          <p className="font-headline font-black text-2xl text-on-surface">{orders.length} Pesanan</p>
        </div>

        <div className="bg-surface-container-low p-6 rounded-md border border-surface-container space-y-2">
          <Award className="w-6 h-6 text-accent-gold" />
          <p className="text-xs text-on-surface-variant font-medium">Status Keanggotaan</p>
          <p className="font-headline font-black text-2xl text-on-surface">Gold Athlete Member</p>
        </div>

        <div className="bg-surface-container-low p-6 rounded-md border border-surface-container space-y-2">
          <Dumbbell className="w-6 h-6 text-primary" />
          <p className="text-xs text-on-surface-variant font-medium">Target Protein Harian</p>
          <p className="font-headline font-black text-2xl text-primary">140g / Hari</p>
        </div>
      </div>

      {/* Recent Order Preview */}
      <div className="bg-surface-container-low p-6 rounded-md border border-surface-container space-y-4">
        <div className="flex items-center justify-between border-b border-surface-container pb-3">
          <h2 className="font-headline font-bold text-base text-on-surface">Pesanan Terakhir Anda</h2>
          <Link href="/member/orders" className="text-xs font-headline font-bold text-primary hover:underline">
            Lihat Semua Pesanan
          </Link>
        </div>

        {latestOrder ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-md bg-surface-container-lowest border border-surface-container">
            <div className="space-y-1">
              <span className="font-headline font-bold text-sm text-on-surface">
                #{latestOrder.orderNumber}
              </span>
              <p className="text-xs text-on-surface-variant">
                {new Date(latestOrder.createdAt).toLocaleDateString('id-ID')} • {latestOrder.items?.length || 0} Produk
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-headline font-bold text-sm text-primary">
                {formatIDR(latestOrder.total || latestOrder.totalAmount || 0)}
              </span>
              <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
                {latestOrder.status}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-on-surface-variant text-center py-6">
            Anda belum memiliki riwayat pesanan.
          </p>
        )}
      </div>
    </div>
  );
}
