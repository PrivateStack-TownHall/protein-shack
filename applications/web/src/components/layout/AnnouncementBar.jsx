'use client';

import { Flame, Sparkles } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { formatIDR } from '@/lib/utils';

export default function AnnouncementBar({ text }) {
  const rules = useCartStore((s) => s.rules);
  const threshold = Number(rules?.free_shipping_threshold ?? 200000);
  const dynamicDefault = `🔥 FUEL YOUR GAINS: Bebas Ongkir otomatis untuk pesanan min. ${formatIDR(threshold)} • 100% Authentic Sports Nutrition`;
  const bannerText = text || (rules?.announcement && rules.announcement.trim()) || dynamicDefault;

  return (
    <div className="bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs py-2 px-4 font-headline tracking-wide text-center flex items-center justify-center gap-2 relative z-50">
      <Flame className="w-3.5 h-3.5 text-accent-gold animate-pulse shrink-0" />
      <span className="font-semibold">{bannerText}</span>
      <Sparkles className="w-3.5 h-3.5 text-accent-gold hidden sm:inline shrink-0" />
    </div>
  );
}
