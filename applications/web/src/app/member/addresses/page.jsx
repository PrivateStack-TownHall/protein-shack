'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, CheckCircle, Trash2, Home, Building2, Dumbbell } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

export default function MemberAddressBookPage() {
  const { user } = useAuthStore();
  
  // Multi-addresses initialized from seed data
  const [addresses, setAddresses] = useState([
    {
      id: 'addr-1',
      label: 'Apartment Senopati (Utama)',
      recipientName: 'Alan Chan Siu-Chung',
      phone: '+6281211112222',
      streetAddress: 'District 8 Senopati, Tower Infinity Lt. 28 No. 28B',
      district: 'Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12190',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'SCBD Office',
      recipientName: 'Alan Chan (Prosha Trading)',
      phone: '+6281211112222',
      streetAddress: 'Pacific Century Place SCBD Lt. 19, Jl. Jend. Sudirman Kav 52-53',
      district: 'Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12190',
      isDefault: false,
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newLabel, setNewLabel] = useState('Kantor');
  const [newRecipient, setNewRecipient] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostal, setNewPostal] = useState('');

  const handleSetDefault = useCallback((id) => {
    setAddresses((prev) =>
      prev.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      }))
    );
  }, []);

  const handleDelete = useCallback((id) => {
    setAddresses((prev) => prev.filter((addr) => addr.id !== id));
  }, []);

  const handleAddAddress = useCallback((e) => {
    e.preventDefault();
    if (!newRecipient || !newPhone || !newStreet || !newCity || !newPostal) return;

    const newAddr = {
      id: `addr-${Date.now()}`,
      label: newLabel,
      recipientName: newRecipient,
      phone: newPhone,
      streetAddress: newStreet,
      district: '',
      city: newCity,
      province: '',
      postalCode: newPostal,
      isDefault: addresses.length === 0,
    };

    setAddresses((prev) => [...prev, newAddr]);
    setShowAddModal(false);
    setNewRecipient('');
    setNewPhone('');
    setNewStreet('');
    setNewCity('');
    setNewPostal('');
  }, [newRecipient, newPhone, newStreet, newCity, newPostal, newLabel, addresses.length]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/member"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary mb-2 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Portal Member
          </Link>
          <h1 className="text-3xl font-extrabold font-headline text-on-surface">
            Buku Alamat Pengiriman (Multi-Address)
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Kelola daftar alamat pengiriman Anda untuk kemudahan checkout instan.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white font-bold text-sm rounded-md shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Alamat Baru
        </button>
      </div>

      {/* Address Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className={`bg-white rounded-md p-6 border transition-all space-y-4 ${
              addr.isDefault
                ? 'border-primary ring-2 ring-primary/10 shadow-md'
                : 'border-outline-variant/30 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-md bg-primary/10 text-primary">
                  {addr.label.toLowerCase().includes('gym') ? (
                    <Dumbbell className="w-4 h-4" />
                  ) : addr.label.toLowerCase().includes('kantor') ? (
                    <Building2 className="w-4 h-4" />
                  ) : (
                    <Home className="w-4 h-4" />
                  )}
                </span>
                <h3 className="font-bold text-base text-on-surface">{addr.label}</h3>
              </div>

              {addr.isDefault && (
                <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Utama (Default)
                </span>
              )}
            </div>

            <div className="text-xs space-y-1.5 text-on-surface-variant">
              <p className="font-bold text-sm text-on-surface">{addr.recipientName}</p>
              <p className="text-primary font-medium">{addr.phone}</p>
              <p className="text-on-surface leading-relaxed pt-1">
                {addr.streetAddress}, {addr.city}, {addr.postalCode}
              </p>
            </div>

            <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-between text-xs">
              {!addr.isDefault ? (
                <button
                  onClick={() => handleSetDefault(addr.id)}
                  className="font-bold text-primary hover:underline"
                >
                  Jadikan Alamat Utama
                </button>
              ) : (
                <span className="text-on-surface-variant/60 italic">Alamat Aktif Saat Checkout</span>
              )}

              <button
                onClick={() => handleDelete(addr.id)}
                className="text-red-500 hover:text-red-700 transition-colors p-1"
                title="Hapus Alamat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add Address */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-md p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <h3 className="text-xl font-bold font-headline text-on-surface">Tambah Alamat Pengiriman</h3>

            <form onSubmit={handleAddAddress} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-on-surface block mb-1">Label Alamat (Contoh: Rumah, Kantor, Gym):</label>
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-on-surface block mb-1">Nama Penerima:</label>
                  <input
                    type="text"
                    value={newRecipient}
                    onChange={(e) => setNewRecipient(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-on-surface block mb-1">No. WhatsApp/HP:</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-on-surface block mb-1">Alamat Lengkap (Jalan, No Rumah):</label>
                <textarea
                  rows={2}
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-on-surface block mb-1">Kota / Kabupaten:</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-on-surface block mb-1">Kode Pos:</label>
                  <input
                    type="text"
                    value={newPostal}
                    onChange={(e) => setNewPostal(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-md border border-outline-variant/40 focus:border-primary outline-none"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-md border border-outline-variant text-on-surface-variant font-bold hover:bg-surface-container"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-primary text-white font-bold hover:bg-primary-dark"
                >
                  Simpan Alamat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
