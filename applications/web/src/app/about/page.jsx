import Image from 'next/image';
import Link from 'next/link';
import { Heart, Sparkles, Dumbbell, Award, Flame, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Our Journey & Artisanal Kitchen | Protein Shack',
  description: 'Kisah di balik Protein Shack: menggabungkan kehangatan bakery artisanal dengan nutrisi fitness tingkat tinggi.',
};

export default function AboutPage() {
  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      {/* Hero Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 text-primary" /> The Sensory Confectioner
          </div>
          <h1 className="font-headline font-black text-4xl sm:text-5xl text-on-surface tracking-tight leading-tight">
            Menghilangkan Rasa "Kapur" dari Dunia Protein Snack
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed font-body">
            Protein Shack lahir dari sebuah frustrasi sederhana: mengapa hampir semua protein bar dan biskuit fitnes di pasaran terasa kering, liat, dan meninggalkan rasa kapur buatan yang tidak menyenangkan?
          </p>
          <p className="text-sm text-on-surface-variant leading-relaxed font-body">
            Kami percaya bahwa mereka yang disiplin berolahraga dan menjaga asupan nutrisi tetap berhak menikmati aroma biskuit cokelat hangat yang keluar dari oven batu.
          </p>
          <div className="pt-2">
            <Link
              href="/cookies"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-md bg-primary text-on-primary font-headline font-bold text-xs shadow-xl shadow-primary/20 hover:scale-105 transition-all"
            >
              <span>Coba Biskuit Pertama Anda</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 relative aspect-square rounded-md overflow-hidden shadow-floating border border-surface-container">
          <Image
            src="https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80"
            alt="Artisanal Kitchen"
            fill
            className="object-cover"
          />
        </div>
      </section>

      {/* 3 Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-surface-container-low p-8 rounded-md border border-surface-container space-y-3">
          <Award className="w-8 h-8 text-primary" />
          <h3 className="font-headline font-bold text-lg text-on-surface">Whey Isolate Berstandar Lab</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Hanya menggunakan 100% grass-fed whey isolate dengan kandungan laktosa sangat rendah sehingga aman untuk perut sensitif.
          </p>
        </div>

        <div className="bg-surface-container-low p-8 rounded-md border border-surface-container space-y-3">
          <Flame className="w-8 h-8 text-primary" />
          <h3 className="font-headline font-bold text-lg text-on-surface">Stone Oven Slow-Bake</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Dipanggang pada suhu terukur 165°C demi menjaga struktur asam amino esensial dan tekstur biskuit yang renyah di tepi namun gooey di tengah.
          </p>
        </div>

        <div className="bg-surface-container-low p-8 rounded-md border border-surface-container space-y-3">
          <Sparkles className="w-8 h-8 text-primary" />
          <h3 className="font-headline font-bold text-lg text-on-surface">Zero Refined White Sugar</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Manis seimbang dari buah monk fruit dan erythritol yang tidak menyebabkan lonjakan gula darah atau penimbunan lemak berlebih.
          </p>
        </div>
      </section>
    </div>
  );
}
