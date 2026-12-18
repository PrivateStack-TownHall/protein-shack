'use client';

import { useQuery } from '@tanstack/react-query';
import { DollarSign, ShoppingBag, Dumbbell, Users, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import apiClient from '@/services/apiClient';
import { formatIDR } from '@/lib/utils';

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => apiClient.get('/admin/overview'),
  });

  const stats = data?.data;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-surface rounded-md animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-surface-container pb-4">
        <div>
          <h1 className="font-headline font-black text-2xl text-on-surface">
            Overview Analytics
          </h1>
          <p className="text-xs text-on-surface-variant">
            Ringkasan performa penjualan, total transaksi, dan katalog produk Protein Shack.
          </p>
        </div>
      </div>

      {/* Metric Cards (Rounded-MD) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface p-6 rounded-md border border-surface-container space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
          <p className="text-xs text-on-surface-variant font-medium">Total Omset Penjualan</p>
          <p className="font-headline font-black text-2xl text-on-surface">
            {formatIDR(stats?.totalRevenue || 0)}
          </p>
        </div>

        <div className="bg-surface p-6 rounded-md border border-surface-container space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <p className="text-xs text-on-surface-variant font-medium">Total Transaksi</p>
          <p className="font-headline font-black text-2xl text-on-surface">
            {stats?.totalOrders || 0} Pesanan
          </p>
        </div>

        <div className="bg-surface p-6 rounded-md border border-surface-container space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-md bg-accent-gold/20 text-accent-gold flex items-center justify-center font-bold">
            <Dumbbell className="w-5 h-5 text-primary" />
          </div>
          <p className="text-xs text-on-surface-variant font-medium">Katalog Produk Aktif</p>
          <p className="font-headline font-black text-2xl text-on-surface">
            {stats?.totalProducts || 0} Produk
          </p>
        </div>

        <div className="bg-surface p-6 rounded-md border border-surface-container space-y-2 shadow-sm">
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-xs text-on-surface-variant font-medium">Total Member Terdaftar</p>
          <p className="font-headline font-black text-2xl text-primary">
            {stats?.totalMembers || 0} Member
          </p>
        </div>
      </div>

      {/* Recent Orders Table (Rounded-MD) */}
      <div className="bg-surface p-6 sm:p-8 rounded-md border border-surface-container space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-surface-container pb-4">
          <div>
            <h2 className="font-headline font-bold text-lg text-on-surface">Pesanan Terbaru Masuk</h2>
            <p className="text-xs text-on-surface-variant">Transaksi e-commerce terkini</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-headline font-bold text-primary hover:underline flex items-center gap-1"
          >
            <span>Semua Pesanan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-container text-on-surface-variant font-headline uppercase text-[10px]">
                <th className="pb-3">Order Number</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Total</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {stats?.recentOrders?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-on-surface-variant">
                    Belum ada pesanan terbaru.
                  </td>
                </tr>
              ) : (
                stats?.recentOrders?.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3 font-mono font-bold text-primary">{order.orderNumber}</td>
                    <td className="py-3">
                      <p className="font-bold text-on-surface">{order.recipientName || order.user?.name || 'Guest'}</p>
                      <p className="text-[10px] text-on-surface-variant">{order.recipientEmail || order.user?.email || '-'}</p>
                    </td>
                    <td className="py-3 font-bold text-on-surface">{formatIDR(order.total || order.totalAmount || 0)}</td>
                    <td className="py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-on-surface-variant">
                      {new Date(order.createdAt).toLocaleDateString('id-ID')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
