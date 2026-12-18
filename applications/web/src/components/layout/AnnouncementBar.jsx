'use client';

import { Flame, Sparkles } from 'lucide-react';

export default function AnnouncementBar({ text }) {
  const defaultText = "🔥 FUEL YOUR GAINS: Bebas Ongkir se-Indonesia untuk pesanan min. Rp 200.000 dengan kode FREESHIP • 100% Authentic Sports Nutrition";

  return (
    <div className="bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs py-2 px-4 font-headline tracking-wide text-center flex items-center justify-center gap-2 relative z-50">
      <Flame className="w-3.5 h-3.5 text-accent-gold animate-pulse" />
      <span className="font-semibold">{text || defaultText}</span>
      <Sparkles className="w-3.5 h-3.5 text-accent-gold hidden sm:inline" />
    </div>
  );
}
