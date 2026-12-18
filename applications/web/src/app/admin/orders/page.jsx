'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Truck, CheckCircle2, Clock, AlertCircle, Search } from 'lucide-react';
import apiClient from '@/services/apiClient';
import { formatIDR } from '@/lib/utils';

const ORDER_STATUS_OPTIONS = [
  { value: '', label: 'Semua Status Pesanan' },
  { value: 'PENDING_PAYMENT', label: 'Menunggu Pembayaran (PENDING_PAYMENT)' },
  { value: 'PAYMENT_VERIFIED', label: 'Pembayaran Terverifikasi (PAYMENT_VERIFIED)' },
  { value: 'PROCESSING', label: 'Diproses Gudang (PROCESSING)' },
  { value: 'PACKING', label: 'Dikemas Rapi (PACKING)' },
  { value: 'OUT_FOR_DELIVERY', label: 'Dalam Pengiriman (OUT_FOR_DELIVERY)' },
  { value: 'COMPLETED', label: 'Pesanan Selesai (COMPLETED)' },
  { value: 'CANCELLED', label: 'Dibatalkan (CANCELLED)' },
];

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', selectedStatus],
    queryFn: () => {
      const params = selectedStatus ? { status: selectedStatus } : {};
      return apiClient.get('/admin/orders', { params });
    },
  });

  const rawOrders = data?.orders || [];

  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return rawOrders;
    const q = searchQuery.toLowerCase();
    return rawOrders.filter((o) =>
      o.orderNumber?.toLowerCase().includes(q) ||
      o.user?.name?.toLowerCase().includes(q) ||
      o.guestName?.toLowerCase().includes(q) ||
      o.trackingNumber?.toLowerCase().includes(q)
    );
  }, [rawOrders, searchQuery]);

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, trackingNumber }) =>
      apiClient.patch(`/admin/orders/${id}/status`, { status, trackingNumber }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-orders']);
    },
  });

  const handleStatusChange = useCallback((id, newStatus) => {
    updateStatusMutation.mutate({ id, status: newStatus });
  }, [updateStatusMutation]);

  const handleTrackingUpdate = useCallback((id, currentTracking) => {
    const tracking = prompt('Masukkan Nomor Resi Ekspedisi (JNE/J&T/Sicepat):', currentTracking || '');
    if (tracking !== null) {
      updateStatusMutation.mutate({ id, trackingNumber: tracking });
    }
  }, [updateStatusMutation]);

  return (
    <div className="bg-surface p-6 sm:p-8 rounded-md border border-surface-container space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-surface-container pb-4">
        <div>
          <h1 className="font-headline font-black text-2xl text-on-surface">
            Manajemen Pesanan & Fulfillment
          </h1>
          <p className="text-xs text-on-surface-variant">
            Update status progres produk dari verifikasi bayar, packaging aman, hingga kurir pengiriman.
          </p>
        </div>

        {/* Status Filter & Search */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Cari order # atau nama..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs px-3 py-2 rounded bg-surface-container border border-surface-container-high text-on-surface focus:outline-none focus:border-primary"
          />

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs font-headline font-semibold px-3 py-2 rounded bg-surface-container border border-surface-container-high text-on-surface focus:outline-none focus:border-primary"
          >
            {ORDER_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-on-surface-variant">
          Memuat data pesanan...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-12 text-center text-xs text-on-surface-variant">
          Tidak ada pesanan ditemukan untuk filter ini.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-container text-on-surface-variant font-headline uppercase text-[10px]">
                <th className="pb-3">Order Number</th>
                <th className="pb-3">Pelanggan</th>
                <th className="pb-3">Items Produk</th>
                <th className="pb-3">Total Belanja</th>
                <th className="pb-3">Resi & Kurir</th>
                <th className="pb-3">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-4">
                    <span className="font-headline font-bold text-on-surface block">#{o.orderNumber}</span>
                    <span className="text-[10px] text-on-surface-variant">
                      {new Date(o.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container">
                      {o.paymentStatus}
                    </span>
                  </td>

                  <td className="py-4">
                    <p className="font-bold text-on-surface">{o.user?.name || o.guestName || o.recipientName}</p>
                    <p className="text-[11px] text-on-surface-variant">{o.guestPhone || o.user?.phone || o.recipientPhone}</p>
                    <p className="text-[10px] text-on-surface-variant/80 truncate max-w-[180px]">{o.shippingCity || o.guestEmail}</p>
                  </td>

                  <td className="py-4">
                    <div className="space-y-1 max-w-xs">
                      {o.items?.map((item) => (
                        <p key={item.id} className="text-[11px] text-on-surface-variant truncate">
                          <strong className="text-on-surface">{item.quantity}x</strong> {item.productName || item.product?.name}
                        </p>
                      ))}
                    </div>
                  </td>

                  <td className="py-4 font-headline font-bold text-primary">
                    {formatIDR(o.total || o.totalAmount || 0)}
                  </td>

                  <td className="py-4">
                    <button
                      onClick={() => handleTrackingUpdate(o.id, o.trackingNumber)}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-surface-container border border-surface-container-high hover:border-primary block transition-colors"
                      title="Klik untuk input nomor resi"
                    >
                      {o.trackingNumber || '+ Input Resi'}
                    </button>
                    <span className="text-[10px] text-on-surface-variant block mt-0.5">
                      {o.shippingCourier || 'JNE Regular'}
                    </span>
                  </td>

                  <td className="py-4">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="text-xs font-headline font-bold px-3 py-1.5 rounded bg-surface-container text-on-surface border border-surface-container-high focus:outline-none focus:border-primary"
                    >
                      <option value="PENDING_PAYMENT">⏳ PENDING_PAYMENT</option>
                      <option value="PAYMENT_VERIFIED">💰 PAYMENT_VERIFIED</option>
                      <option value="PROCESSING">⚙️ PROCESSING</option>
                      <option value="PACKING">📦 PACKING</option>
                      <option value="OUT_FOR_DELIVERY">🚚 OUT_FOR_DELIVERY</option>
                      <option value="COMPLETED">✅ COMPLETED</option>
                      <option value="CANCELLED">❌ CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
