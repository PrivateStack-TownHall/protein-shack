'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Check } from 'lucide-react';
import apiClient from '@/services/apiClient';
import { formatIDR } from '@/lib/utils';

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [editingStockId, setEditingStockId] = useState(null);
  const [newStockValue, setNewStockValue] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => apiClient.get('/admin/products'),
  });

  const products = data?.products || [];

  // Mutation to update stock
  const stockMutation = useMutation({
    mutationFn: ({ id, stock }) => apiClient.patch(`/admin/products/${id}/stock`, { stock }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-products']);
      setEditingStockId(null);
    },
  });

  // Mutation to delete product
  const deleteMutation = useMutation({
    mutationFn: (id) => apiClient.delete(`/admin/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-products']);
    },
  });

  const handleSaveStock = (id) => {
    if (newStockValue === '') return;
    stockMutation.mutate({ id, stock: parseInt(newStockValue, 10) });
  };

  const handleDelete = (id, name) => {
    if (confirm(`Apakah Anda yakin ingin menghapus '${name}' dari katalog?`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="bg-surface p-6 sm:p-8 rounded-md border border-surface-container space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-surface-container pb-4">
        <div>
          <h1 className="font-headline font-black text-2xl text-on-surface">
            Manajemen Produk & Stok Suplemen
          </h1>
          <p className="text-xs text-on-surface-variant">
            Total {products.length} produk terdaftar di sistem CMS.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary font-headline font-bold text-xs hover:bg-primary-container transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk Baru</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-on-surface-variant">
          Memuat data produk...
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-container text-on-surface-variant font-headline uppercase text-[10px]">
                <th className="pb-3">Produk</th>
                <th className="pb-3">Kategori</th>
                <th className="pb-3">Harga</th>
                <th className="pb-3">Protein</th>
                <th className="pb-3">Stok Gudang</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded overflow-hidden bg-surface-container-lowest border border-surface-container shrink-0">
                        <Image src={p.image} alt={p.name} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-headline font-bold text-on-surface">{p.name}</p>
                        <p className="text-[10px] text-on-surface-variant font-mono">/{p.slug}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 text-on-surface-variant">
                    {p.category?.name || '-'}
                  </td>

                  <td className="py-3 font-headline font-bold text-primary">
                    {formatIDR(p.price)}
                  </td>

                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded-full bg-[#ffdf9b] text-[#553000] font-headline font-bold text-[10px]">
                      {p.protein}g Protein
                    </span>
                  </td>

                  <td className="py-3">
                    {editingStockId === p.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={newStockValue}
                          onChange={(e) => setNewStockValue(e.target.value)}
                          className="w-16 p-1 text-xs border rounded bg-surface-container-lowest focus:outline-none"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveStock(p.id)}
                          className="p-1 rounded-md bg-primary text-white hover:bg-primary-container"
                          title="Simpan"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingStockId(p.id);
                          setNewStockValue(String(p.stock));
                        }}
                        className={`font-mono font-bold text-xs px-2.5 py-1 rounded-md border transition-colors ${
                          p.stock <= 10
                            ? 'bg-error-container text-error border-error/30'
                            : 'bg-surface-container border-surface-container-high text-on-surface hover:border-primary'
                        }`}
                        title="Klik untuk ubah stok"
                      >
                        {p.stock} pcs {p.stock <= 10 && '⚠️ Low'}
                      </button>
                    )}
                  </td>

                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="p-2 text-error hover:bg-error-container/40 rounded-md transition-colors"
                      title="Hapus Produk"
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
  );
}
