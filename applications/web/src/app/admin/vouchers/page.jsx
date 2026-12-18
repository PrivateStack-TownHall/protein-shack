'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tag, Plus, Trash2, Loader2 } from 'lucide-react';
import apiClient from '@/services/apiClient';
import { formatIDR } from '@/lib/utils';

export default function AdminVouchersPage() {
  const queryClient = useQueryClient();
  const [newCode, setNewCode] = useState('');
  const [discountType, setDiscountType] = useState('PERCENT');
  const [discountValue, setDiscountValue] = useState('');
  const [minSpend, setMinSpend] = useState('100000');
  const [maxDiscount, setMaxDiscount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-vouchers'],
    queryFn: () => apiClient.get('/admin/vouchers'),
  });

  const vouchers = data?.vouchers || [];

  const createMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/admin/vouchers', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-vouchers']);
      setNewCode('');
      setDiscountValue('');
      setMaxDiscount('');
      setIsSubmitting(false);
    },
    onError: () => {
      setIsSubmitting(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/admin/vouchers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-vouchers']);
    },
  });

  const handleCreateVoucher = useCallback((e) => {
    e.preventDefault();
    if (!newCode || !discountValue) return;

    setIsSubmitting(true);
    createMutation.mutate({
      code: newCode.toUpperCase().trim(),
      discountType,
      discountValue: parseFloat(discountValue),
      minSpend: parseFloat(minSpend) || 0,
      maxDiscount: maxDiscount ? parseFloat(maxDiscount) : undefined,
    });
  }, [newCode, discountValue, discountType, minSpend, maxDiscount, createMutation]);

  const handleDelete = useCallback((id) => {
    if (confirm('Apakah Anda yakin ingin menghapus voucher ini?')) {
      deleteMutation.mutate(id);
    }
  }, [deleteMutation]);

  return (
    <div className="space-y-8">
      {/* Create Voucher Form */}
      <div className="bg-surface p-6 sm:p-8 rounded-md border border-surface-container space-y-4 shadow-sm">
        <h2 className="font-headline font-black text-xl text-on-surface flex items-center gap-2">
          <Tag className="w-5 h-5 text-primary" />
          <span>Buat Kupon Promo Keranjang Baru</span>
        </h2>
        <p className="text-xs text-on-surface-variant">
          Kode kupon ini dapat digunakan pelanggan saat checkout atau di drawer keranjang belanja.
        </p>

        <form onSubmit={handleCreateVoucher} className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
          <div className="sm:col-span-1">
            <label className="text-[11px] font-bold text-on-surface block mb-1">Kode Voucher *</label>
            <input
              type="text"
              placeholder="cth: GAINS20"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              required
              className="w-full text-xs p-2.5 rounded border border-surface-container-highest bg-surface-container-lowest focus:border-primary focus:outline-none uppercase font-headline font-bold"
            />
          </div>

          <div className="sm:col-span-1">
            <label className="text-[11px] font-bold text-on-surface block mb-1">Tipe Diskon</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value)}
              className="w-full text-xs p-2.5 rounded border border-surface-container-highest bg-surface-container-lowest focus:border-primary focus:outline-none font-headline font-semibold"
            >
              <option value="PERCENT">Persen (%)</option>
              <option value="FIXED">Nominal (Rp)</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <label className="text-[11px] font-bold text-on-surface block mb-1">Besar Diskon *</label>
            <input
              type="number"
              placeholder={discountType === 'PERCENT' ? '20 (%)' : '25000 (Rp)'}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              required
              className="w-full text-xs p-2.5 rounded border border-surface-container-highest bg-surface-container-lowest focus:border-primary focus:outline-none font-bold"
            />
          </div>

          <div className="sm:col-span-1">
            <label className="text-[11px] font-bold text-on-surface block mb-1">Min. Belanja (Rp)</label>
            <input
              type="number"
              value={minSpend}
              onChange={(e) => setMinSpend(e.target.value)}
              className="w-full text-xs p-2.5 rounded border border-surface-container-highest bg-surface-container-lowest focus:border-primary focus:outline-none font-medium"
            />
          </div>

          <div className="sm:col-span-1 flex items-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-md bg-primary text-on-primary font-headline font-bold text-xs shadow-md hover:bg-primary-container transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>Simpan Voucher</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Vouchers List */}
      <div className="bg-surface p-6 sm:p-8 rounded-md border border-surface-container space-y-4 shadow-sm">
        <h3 className="font-headline font-bold text-lg text-on-surface">
          Daftar Voucher Promo Aktif ({vouchers.length})
        </h3>

        {isLoading ? (
          <p className="text-xs text-on-surface-variant py-4">Memuat voucher...</p>
        ) : vouchers.length === 0 ? (
          <p className="text-xs text-on-surface-variant py-4">Belum ada kupon diskon.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-surface-container text-on-surface-variant font-headline uppercase text-[10px]">
                  <th className="pb-3">Kode Voucher</th>
                  <th className="pb-3">Potongan</th>
                  <th className="pb-3">Minimal Belanja</th>
                  <th className="pb-3">Terpakai</th>
                  <th className="pb-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3">
                      <span className="font-headline font-black text-xs text-primary px-3 py-1 rounded-full bg-primary/10">
                        {v.code}
                      </span>
                    </td>
                    <td className="py-3 font-bold text-on-surface">
                      {v.discountType === 'PERCENT' ? `${v.discountValue}% Off` : formatIDR(v.discountValue)}
                    </td>
                    <td className="py-3 text-on-surface-variant">
                      {formatIDR(v.minSpend)}
                    </td>
                    <td className="py-3 text-on-surface font-semibold">
                      {v.usageCount} kali
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleDelete(v.id)}
                        className="p-1.5 text-error hover:bg-error-container/40 rounded-md transition-colors"
                        title="Hapus voucher"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
