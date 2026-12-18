'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Copy, ArrowRight, Clock, MapPin, Truck } from 'lucide-react';
import apiClient from '@/services/apiClient';
import { formatIDR } from '@/lib/utils';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Lazy confetti trigger
    import('canvas-confetti').then((confettiModule) => {
      const confetti = confettiModule.default || confettiModule;
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6f4627', '#8b5e3c', '#f59e0b', '#ffe3d1'],
      });
    }).catch(() => {
      // Ignore if confetti unavailable
    });
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => apiClient.get(`/orders/${orderId}`),
  });

  const order = data?.order;

  const handleCopyOrderNumber = useCallback(() => {
    if (order?.orderNumber) {
      navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [order?.orderNumber]);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-md bg-surface-container animate-pulse mx-auto" />
        <p className="text-xs text-on-surface-variant">Memuat rincian pesanan Anda...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 space-y-8">
      {/* Success Hero */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-md bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="font-headline font-black text-3xl sm:text-4xl text-on-surface">
          Pesanan Berhasil Dibuat!
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant max-w-md mx-auto">
          Terima kasih telah memesan di Protein Shack. Tim gudang kami sedang memproses dan menyiapkan paket suplemen & nutrisi Anda!
        </p>

        {/* Order Number pill */}
        <div className="pt-2">
          <button
            onClick={handleCopyOrderNumber}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-surface-container border border-surface-container-highest text-xs font-headline font-bold text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <span>Nomor Pesanan: #{order?.orderNumber || orderId}</span>
            <Copy className="w-3.5 h-3.5 text-primary" />
            {copied && <span className="text-[10px] text-primary">Tersalin!</span>}
          </button>
        </div>
      </div>

      {/* Order Status Timeline */}
      <div className="bg-surface-container-low p-6 rounded-md border border-surface-container space-y-4 shadow-sm">
        <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider">
          Status Progres Pesanan
        </h3>
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2 rounded-md bg-primary/10 text-primary font-bold">
            <span className="block text-base">📝</span>
            <span className="text-[10px]">Diterima</span>
          </div>
          <div className="p-2 rounded-md bg-surface-container text-on-surface-variant font-medium">
            <span className="block text-base">⚡</span>
            <span className="text-[10px]">Diproses</span>
          </div>
          <div className="p-2 rounded-md bg-surface-container text-on-surface-variant font-medium">
            <span className="block text-base">📦</span>
            <span className="text-[10px]">Dikemas</span>
          </div>
          <div className="p-2 rounded-md bg-surface-container text-on-surface-variant font-medium">
            <span className="block text-base">🚚</span>
            <span className="text-[10px]">Terkirim</span>
          </div>
        </div>
      </div>

      {/* Order Details Card */}
      <div className="bg-surface-container-low p-6 sm:p-8 rounded-md border border-surface-container space-y-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-surface-container pb-4">
          <h2 className="font-headline font-bold text-lg text-on-surface">Rincian Pembelian</h2>
          <span className="text-xs px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-semibold">
            {order?.paymentStatus || 'UNPAID'}
          </span>
        </div>

        {/* Product Items */}
        <div className="space-y-3 divide-y divide-surface-container">
          {order?.items?.map((item) => (
            <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
              <div>
                <p className="font-headline font-bold text-sm text-on-surface">
                  {item.productName || item.product?.name}
                </p>
                <p className="text-on-surface-variant">
                  {item.quantity}x {item.packType}
                </p>
              </div>
              <span className="font-headline font-bold text-sm text-on-surface">
                {formatIDR(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="space-y-2 pt-4 border-t border-surface-container text-xs">
          <div className="flex justify-between text-on-surface-variant">
            <span>Subtotal Produk</span>
            <span>{formatIDR(order?.total || order?.totalAmount || 0)}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>Ongkos Kirim ({order?.shippingCourier || 'JNE Regular'})</span>
            <span>GRATIS</span>
          </div>
          <div className="flex justify-between text-base font-headline font-black text-on-surface pt-2 border-t border-surface-container">
            <span>Total Tagihan</span>
            <span className="text-primary">{formatIDR(order?.total || order?.totalAmount || 0)}</span>
          </div>
        </div>

        {/* Delivery Destination */}
        <div className="pt-4 border-t border-surface-container text-xs space-y-1">
          <p className="font-bold text-on-surface flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" /> Alamat Pengiriman:
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            {order?.shippingAddress || 'Alamat Terdaftar'}, {order?.shippingCity || ''}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {order?.trackingToken && (
          <Link
            href={`/tracking/${order.trackingToken}`}
            className="px-6 py-3 rounded-md bg-secondary-container hover:bg-secondary-container/80 text-on-secondary-container font-headline font-bold text-xs text-center transition-colors"
          >
            Lacak Live Order Tracking
          </Link>
        )}

        <Link
          href="/products"
          className="px-8 py-3.5 rounded-md bg-primary hover:bg-primary-container text-on-primary font-headline font-bold text-xs text-center shadow-md transition-all flex items-center justify-center gap-2"
        >
          <span>Lanjut Belanja</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
