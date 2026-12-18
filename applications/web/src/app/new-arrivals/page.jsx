'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Flame, Clock, Sparkles } from 'lucide-react';
import apiClient from '@/services/apiClient';
import ProductCard from '@/components/product/ProductCard';

export default function NewArrivalsPage() {
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 45, seconds: 12 });

  const { data } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: () => apiClient.get('/products/new-arrivals'),
  });

  const products = data?.products || [];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 3, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatPad = (num) => String(num).padStart(2, '0');

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero Same-Day Dispatch & Fresh Drop Countdown */}
      <div className="bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-md p-8 sm:p-14 shadow-soft-cocoa relative overflow-hidden text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-accent-gold text-xs font-headline font-bold uppercase tracking-widest shadow-sm">
          <Flame className="w-4 h-4 text-accent-gold animate-bounce" />
          <span>New Releases &amp; Limited Restock</span>
        </div>

        <h1 className="font-headline font-black text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight">
          New Arrivals &amp; Fresh Drops
        </h1>

        <p className="text-sm text-[#ffe3d1] max-w-xl mx-auto leading-relaxed">
          Rilisan terbaru whey isolate, suplemen performa teruji lab, camilan tinggi protein, dan gear latihan unggulan. Stok batch terbaru siap kirim hari ini.
        </p>

        {/* Dispatch Cutoff Timer */}
        <div className="pt-4 flex items-center justify-center gap-3 sm:gap-4 font-headline text-on-surface">
          <div className="p-4 sm:p-6 rounded-md bg-surface-container-lowest shadow-lg min-w-[70px] sm:min-w-[90px]">
            <span className="font-black text-3xl sm:text-5xl text-primary">{formatPad(timeLeft.hours)}</span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mt-1">Jam</span>
          </div>
          <span className="text-3xl sm:text-5xl font-black text-white">:</span>
          <div className="p-4 sm:p-6 rounded-md bg-surface-container-lowest shadow-lg min-w-[70px] sm:min-w-[90px]">
            <span className="font-black text-3xl sm:text-5xl text-primary">{formatPad(timeLeft.minutes)}</span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mt-1">Menit</span>
          </div>
          <span className="text-3xl sm:text-5xl font-black text-white">:</span>
          <div className="p-4 sm:p-6 rounded-md bg-surface-container-lowest shadow-lg min-w-[70px] sm:min-w-[90px]">
            <span className="font-black text-3xl sm:text-5xl text-primary">{formatPad(timeLeft.seconds)}</span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mt-1">Detik</span>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-center gap-2 text-xs text-[#ffe3d1]/80">
          <Clock className="w-4 h-4 text-accent-gold" />
          <span>Same-Day Dispatch: Pesanan terverifikasi sebelum batas waktu diproses dan dikirim di hari yang sama.</span>
        </div>
      </div>

      {/* New Arrivals Grid */}
      <div className="space-y-8">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkles className="w-3.5 h-3.5 text-accent-gold" /> Latest Supplement &amp; Nutrition Drops
          </div>
          <h2 className="font-headline font-extrabold text-3xl text-on-surface">
            Produk Terbaru &amp; Restock Terpopuler
          </h2>
          <p className="text-xs text-on-surface-variant">
            Amankan suplemen dan perlengkapan latihan favoritmu sebelum kuota stok hari ini habis dipesan.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
