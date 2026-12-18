'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Package, ArrowRight } from 'lucide-react';
import apiClient from '@/services/apiClient';
import { formatIDR } from '@/lib/utils';

export default function MemberOrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => apiClient.get('/orders/my'),
  });

  const orders = data?.orders || [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 bg-surface-container rounded-md animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline font-black text-2xl text-on-surface">Riwayat Pesanan</h1>
        <p className="text-xs text-on-surface-variant">
          Daftar seluruh pesanan suplemen, camilan protein, dan perlengkapan gym yang pernah Anda buat di Protein Shack.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-surface-container-low p-12 rounded-md border border-surface-container text-center space-y-4">
          <Package className="w-12 h-12 text-on-surface-variant mx-auto" />
          <p className="font-headline font-bold text-base text-on-surface">Belum Ada Pesanan</p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-primary text-on-primary font-bold text-xs"
          >
            Mulai Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-surface-container-low p-6 rounded-md border border-surface-container space-y-4 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-surface-container pb-3">
                <div className="space-y-0.5">
                  <span className="font-headline font-black text-sm text-on-surface">
                    #{order.orderNumber}
                  </span>
                  <p className="text-[11px] text-on-surface-variant">
                    {new Date(order.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-headline font-bold">
                    Status: {order.status}
                  </span>
                  <span className="text-xs px-3 py-1 rounded-full bg-surface-container text-on-surface font-semibold">
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-xs">
                    <span className="text-on-surface font-medium truncate max-w-xs">
                      {item.quantity}x {item.productName || item.product?.name} ({item.packType})
                    </span>
                    <span className="font-bold text-on-surface">
                      {formatIDR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-surface-container flex items-center justify-between">
                <span className="text-xs text-on-surface-variant">
                  Total Bayar: <strong className="font-headline font-black text-sm text-primary">{formatIDR(order.total || order.totalAmount || 0)}</strong>
                </span>

                <Link
                  href={`/order-success/${order.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-headline font-bold text-primary hover:underline"
                >
                  <span>Lihat Rincian & Tracking</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
