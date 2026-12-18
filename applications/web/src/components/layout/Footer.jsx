import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Mail, Phone, Dumbbell, Flame, ShieldCheck, HeartPulse, Droplets } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-on-background text-[#ffe3d1] relative overflow-hidden pt-20 pb-12 mt-24">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-container/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-white/10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md overflow-hidden bg-white/10 flex items-center justify-center p-1">
                <Image src="/logo.png" alt="Protein Shack" width={40} height={40} className="object-cover" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline font-extrabold text-2xl text-white">
                  Protein<span className="text-primary-fixed">Shack</span>
                </span>
                <span className="text-[10px] text-accent-gold font-bold uppercase tracking-widest">
                  Fuel Your Gains
                </span>
              </div>
            </div>
            <p className="text-sm text-[#d5c3b8] leading-relaxed max-w-sm">
              One-stop fitness and sports nutrition e-commerce store. Menyediakan whey isolate teruji lab, creatine murni, pre-workout bertenaga, camilan bernutrisi, dan perlengkapan gym premium untuk mendukung gaya hidup aktif Anda.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-primary-fixed font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-accent-gold" /> 100% Produk Otentik
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-primary-fixed font-semibold">
                <Dumbbell className="w-3.5 h-3.5 text-accent-gold" /> Lab-Tested Quality
              </span>
            </div>
          </div>

          {/* 6 Core Categories */}
          <div className="space-y-4">
            <h4 className="font-headline font-bold text-white text-sm uppercase tracking-wider">Kategori Utama</h4>
            <ul className="space-y-2.5 text-sm text-[#d5c3b8]">
              <li><Link href="/products?category=protein-muscle-building" className="hover:text-white transition-colors">Protein & Muscle Building</Link></li>
              <li><Link href="/products?category=performance-supplements" className="hover:text-white transition-colors">Performance Supplements</Link></li>
              <li><Link href="/products?category=healthy-snacks-energy" className="hover:text-white transition-colors">Healthy Snacks & Energy</Link></li>
              <li><Link href="/products?category=vitamins-wellness" className="hover:text-white transition-colors">Vitamins & Wellness</Link></li>
              <li><Link href="/products?category=hydration-recovery" className="hover:text-white transition-colors">Hydration & Recovery</Link></li>
              <li><Link href="/products?category=gym-accessories" className="hover:text-white transition-colors">Gym Accessories</Link></li>
            </ul>
          </div>

          {/* Goal Collections */}
          <div className="space-y-4">
            <h4 className="font-headline font-bold text-white text-sm uppercase tracking-wider">Belanja Sesuai Target</h4>
            <ul className="space-y-2.5 text-sm text-[#d5c3b8]">
              <li><Link href="/products?collection=Muscle Building" className="hover:text-white transition-colors">Muscle Building</Link></li>
              <li><Link href="/products?collection=Pre-Workout Essentials" className="hover:text-white transition-colors">Pre-Workout Essentials</Link></li>
              <li><Link href="/products?collection=Recovery Essentials" className="hover:text-white transition-colors">Recovery Essentials</Link></li>
              <li><Link href="/products?collection=Healthy Daily Routine" className="hover:text-white transition-colors">Healthy Daily Routine</Link></li>
              <li><Link href="/products?collection=Gym Starter Kit" className="hover:text-white transition-colors">Gym Starter Kit</Link></li>
              <li><Link href="/products?collection=On-the-Go Nutrition" className="hover:text-white transition-colors">On-the-Go Nutrition</Link></li>
            </ul>
          </div>

          {/* Customer Service & Office */}
          <div className="space-y-4">
            <h4 className="font-headline font-bold text-white text-sm uppercase tracking-wider">Layanan Pelanggan</h4>
            <div className="space-y-3 text-sm text-[#d5c3b8]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary-fixed shrink-0 mt-0.5" />
                <span>Protein Shack Flagship Hub, Jakarta Selatan 12190</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary-fixed shrink-0" />
                <span>+62 812-9876-5432</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary-fixed shrink-0" />
                <span>support@proteinshack.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#a69285] gap-4">
          <p>© 2026 Protein Shack. Fuel Your Gains. All Rights Reserved.</p>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-white transition-colors">Tentang Kami</Link>
            <Link href="/contact" className="hover:text-white transition-colors">FAQ & Bantuan</Link>
            <Link href="/admin" className="hover:text-white transition-colors">Admin CMS</Link>
            <Link href="/api/docs" target="_blank" className="hover:text-white transition-colors">Swagger API Docs</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
