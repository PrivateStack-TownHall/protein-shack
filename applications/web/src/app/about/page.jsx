import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Dumbbell, Truck, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Tentang Kami | Protein Shack — Sports Nutrition Store',
  description: 'Kisah di balik Protein Shack: one-stop fitness & sports nutrition e-commerce dengan suplemen teruji lab, camilan protein, dan perlengkapan gym.',
};

export default function AboutPage() {
  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      {/* Hero Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
            <Dumbbell className="w-3.5 h-3.5 text-primary" /> Fuel Your Gains Since 2024
          </div>
          <h1 className="font-headline font-black text-4xl sm:text-5xl text-on-surface tracking-tight leading-tight">
            One-Stop Sports Nutrition &amp; Fitness Store untuk Performa Maksimal
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed font-body">
            Protein Shack hadir untuk menjembatani kebutuhan atlet, gym-goers, dan profesional aktif akan suplemen serta nutrisi harian yang terjamin keasliannya—dari 100% Hydrolyzed Whey Isolate dan Creapure® Creatine hingga camilan berprotein tinggi dan aksesoris latihan.
          </p>
          <p className="text-sm text-on-surface-variant leading-relaxed font-body">
            Setiap produk dilengkapi profil makronutrisi transparan, tanpa bahan pengisi tersembunyi, dan siap dikirim cepat dari hub Jakarta Selatan.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-md bg-primary text-on-primary font-headline font-bold text-xs shadow-xl shadow-primary/20 hover:scale-105 transition-all"
            >
              <span>Jelajahi Katalog Produk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/calculator"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-md border border-outline-variant bg-surface-container-low text-primary font-headline font-bold text-xs hover:bg-surface-container transition-colors"
            >
              <span>Hitung Target Protein Harian</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 relative aspect-square rounded-md overflow-hidden shadow-floating border border-surface-container">
          <Image
            src="https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=800&q=80"
            alt="Protein Shack Sports Nutrition Store"
            fill
            className="object-cover"
          />
        </div>
      </section>

      {/* 3 Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-surface-container-low p-8 rounded-md border border-surface-container space-y-3">
          <ShieldCheck className="w-8 h-8 text-primary" />
          <h3 className="font-headline font-bold text-lg text-on-surface">100% Otentik &amp; Teruji Lab</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Seluruh whey isolate, micellar casein, creatine, dan vitamin terjamin asli, terverifikasi laboratorium, serta transparan pada setiap takaran saji.
          </p>
        </div>

        <div className="bg-surface-container-low p-8 rounded-md border border-surface-container space-y-3">
          <Truck className="w-8 h-8 text-primary" />
          <h3 className="font-headline font-bold text-lg text-on-surface">Pengiriman Cepat &amp; Live Tracking</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Kemasan aman dengan pelacakan order real-time via tracking token untuk member maupun guest, serta gratis ongkir otomatis sesuai ambang batas toko.
          </p>
        </div>

        <div className="bg-surface-container-low p-8 rounded-md border border-surface-container space-y-3">
          <Sparkles className="w-8 h-8 text-primary" />
          <h3 className="font-headline font-bold text-lg text-on-surface">Ekosistem 6 Pilar Latihan</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Mulai dari suplemen otot, performa, vitamin, elektrolit, camilan sehat rendah gula, hingga shaker dan lifting straps dalam satu tempat.
          </p>
        </div>
      </section>
    </div>
  );
}
