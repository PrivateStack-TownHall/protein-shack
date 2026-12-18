'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <h1 className="font-headline font-black text-4xl sm:text-5xl text-on-surface tracking-tight">
          Hubungi Tim Kami
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Ada pertanyaan seputar kandungan suplemen, pesanan corporate / gym bundle, atau ekspedisi pengiriman? Tim Protein Shack siap membantu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Contact Information */}
        <div className="lg:col-span-5 bg-surface-container-low p-8 rounded-md border border-surface-container space-y-8">
          <div className="space-y-3">
            <h2 className="font-headline font-bold text-xl text-on-surface">Protein Shack Hub</h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Layanan operasional toko online kami aktif setiap hari untuk memproses pesanan cepat Anda.
            </p>
          </div>

          <div className="space-y-4 text-xs text-on-surface-variant">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-on-surface">Alamat Kantor & Gudang</p>
                <p>Jl. Senopati Raya No. 42, Kebayoran Baru, Jakarta Selatan 12190</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-on-surface">Customer Service (WhatsApp)</p>
                <p>+62 812-9876-5432 (Senin - Minggu, 08:00 - 20:00 WIB)</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-on-surface">Email Inquiries</p>
                <p>orders@proteinshack.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-surface-container-low p-8 rounded-md border border-surface-container">
          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
              <h3 className="font-headline font-bold text-2xl text-on-surface">Pesan Anda Telah Terkirim!</h3>
              <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
                Tim support kami akan menanggapi pesan Anda melalui WhatsApp atau Email dalam 1x24 jam kerja.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 rounded-md bg-primary text-on-primary font-bold text-xs"
              >
                Kirim Pesan Lain
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-headline font-bold text-on-surface">Nama Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs p-3 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                    placeholder="Nama Anda"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-headline font-bold text-on-surface">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full text-xs p-3 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                    placeholder="name@email.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-headline font-bold text-on-surface">Subjek Pertanyaan *</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full text-xs p-3 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                  placeholder="Contoh: Konsultasi Nutrisi / Suplemen Gym"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-headline font-bold text-on-surface">Pesan Anda *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full text-xs p-3 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                  placeholder="Tuliskan pertanyaan detail Anda di sini..."
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 rounded-md bg-primary text-on-primary font-headline font-bold text-xs flex items-center justify-center gap-2 hover:bg-primary-container transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Pesan</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
