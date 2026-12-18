'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowLeft, 
  MapPin, 
  Phone, 
  CreditCard,
  Copy,
  Check
} from 'lucide-react';
import { formatIDR } from '@/lib/utils';

const STATUS_STEPS = [
  { key: 'PENDING_PAYMENT', label: 'Menunggu Bayar', desc: 'Menunggu verifikasi pembayaran' },
  { key: 'PAYMENT_VERIFIED', label: 'Terverifikasi', desc: 'Pembayaran sukses diterima' },
  { key: 'PROCESSING', label: 'Diproses', desc: 'Pesanan disiapkan di gudang' },
  { key: 'PACKING', label: 'Dikemas', desc: 'Packaging higienis & proteksi' },
  { key: 'OUT_FOR_DELIVERY', label: 'Dikirim', desc: 'Kurir menuju alamat tujuan' },
  { key: 'COMPLETED', label: 'Selesai', desc: 'Pesanan telah diterima' },
];

export default function LiveTrackingPage({ params }) {
  const { token } = params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchTracking() {
      try {
        setLoading(true);
        const res = await fetch(`/api/tracking/${token}`);
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Token pelacakan tidak valid');
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      fetchTracking();
    }
  }, [token]);

  const copyToken = useCallback(() => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-on-surface-variant font-medium">Memuat status pelacakan langsung...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-md p-8 text-center space-y-5 shadow-sm border border-outline-variant/30">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">Pelacakan Tidak Ditemukan</h2>
          <p className="text-sm text-on-surface-variant">
            {error || 'Tidak ada data pesanan yang cocok dengan token pelacakan ini.'}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-md hover:bg-primary-dark transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === data.status);
  const isCancelled = data.status === 'CANCELLED';

  return (
    <div className="min-h-screen bg-surface py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary mb-2 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog Toko
            </Link>
            <h1 className="text-3xl font-extrabold font-headline text-on-surface">
              Live Order Tracking
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Pantau perjalanan produk Anda tanpa perlu login akun.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-white border border-outline-variant/30 px-3 py-2 rounded-md flex items-center gap-2 text-xs">
              <span className="text-on-surface-variant font-medium">Tracking Token:</span>
              <span className="font-mono font-bold text-on-surface">{token}</span>
              <button
                onClick={copyToken}
                className="text-primary hover:text-primary-dark ml-1 p-1"
                title="Salin Token"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Live Stepper Card */}
        <div className="bg-white rounded-md p-6 sm:p-8 shadow-sm border border-outline-variant/30 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-4">
            <div>
              <span className="text-xs font-bold text-primary uppercase tracking-wider">
                Order #{data.orderNumber}
              </span>
              <h2 className="text-xl font-bold font-headline text-on-surface mt-0.5">
                {isCancelled
                  ? 'Pesanan Dibatalkan'
                  : currentStepIdx >= 4
                  ? 'Dalam Perjalanan Menuju Alamat Anda'
                  : currentStepIdx >= 2
                  ? 'Sedang Dipersiapkan Tim Gudang'
                  : 'Menunggu Pembayaran'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 text-xs font-bold rounded-full ${
                  isCancelled
                    ? 'bg-red-100 text-red-700'
                    : data.status === 'COMPLETED'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-primary/10 text-primary'
                }`}
              >
                {data.status}
              </span>
              <span className="text-xs text-on-surface-variant">
                {new Date(data.createdAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>

          {/* Stepper Progress */}
          {!isCancelled ? (
            <div className="py-4">
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                {STATUS_STEPS.map((step, idx) => {
                  const isDone = idx < currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  return (
                    <div key={step.key} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : isCurrent
                              ? 'bg-primary text-white ring-4 ring-primary/20'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                        </div>
                        <div
                          className={`flex-1 h-1 rounded-full ${
                            isDone ? 'bg-emerald-600' : 'bg-surface-container'
                          }`}
                        />
                      </div>
                      <div>
                        <p
                          className={`text-xs font-bold ${
                            isCurrent ? 'text-primary' : isDone ? 'text-on-surface' : 'text-on-surface-variant'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[10px] text-on-surface-variant">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs">
              Pesanan ini telah dibatalkan. Jika Anda telah melakukan transfer, dana akan segera dikembalikan oleh sistem customer support kami.
            </div>
          )}

          {/* Tracking Number / Expedition */}
          {data.trackingNumber && (
            <div className="p-4 rounded-md bg-surface-container-low border border-surface-container flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-bold text-on-surface">Ekspedisi: {data.shippingCourier || 'JNE Regular'}</p>
                  <p className="text-on-surface-variant">Nomor Resi: <span className="font-mono font-bold text-primary">{data.trackingNumber}</span></p>
                </div>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(data.trackingNumber);
                  alert('Nomor resi berhasil disalin!');
                }}
                className="text-xs font-bold text-primary hover:underline"
              >
                Salin Resi
              </button>
            </div>
          )}
        </div>

        {/* Snapshot Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Address Snapshot */}
          <div className="bg-white rounded-md p-6 shadow-sm border border-outline-variant/30 space-y-3">
            <h3 className="font-bold font-headline text-base text-on-surface flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" /> Alamat Pengiriman (Address Snapshot)
            </h3>
            <div className="space-y-1 text-on-surface-variant">
              <p className="font-bold text-sm text-on-surface">{data.recipientName || data.guestName}</p>
              <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {data.recipientPhone || data.guestPhone}</p>
              <p className="leading-relaxed pt-1">
                {data.shippingAddress}, {data.shippingCity}, {data.shippingPostalCode}
              </p>
            </div>
          </div>

          {/* Items Summary */}
          <div className="bg-white rounded-md p-6 shadow-sm border border-outline-variant/30 space-y-3">
            <h3 className="font-bold font-headline text-base text-on-surface flex items-center gap-2">
              <Package className="w-4 h-4 text-primary" /> Rincian Produk
            </h3>
            <div className="divide-y divide-outline-variant/20 max-h-48 overflow-y-auto">
              {data.items?.map((item) => (
                <div key={item.id} className="py-2 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-on-surface">{item.productName || item.product?.name}</p>
                    <p className="text-on-surface-variant">Jumlah: {item.quantity}x</p>
                  </div>
                  <span className="font-bold text-on-surface">
                    {formatIDR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-outline-variant/20 flex justify-between font-bold text-sm text-on-surface">
              <span>Total Pembayaran:</span>
              <span className="text-primary">{formatIDR(data.total || data.totalAmount || 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
