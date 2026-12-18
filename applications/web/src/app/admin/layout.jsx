'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Settings,
  ArrowLeft,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  // "Menu Tambah Produk hilangkan karena sudah ada di Katalog & Stok"
  const links = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Katalog & Stok', href: '/admin/products', icon: Package },
    { label: 'Pesanan & Resi', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Kupon Diskon', href: '/admin/vouchers', icon: Tag },
    { label: 'Aturan Cart', href: '/admin/cart-rules', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-surface-container-low/30 flex flex-col">
      {/* TopBar Header */}
      <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-surface-container shadow-sm">
        {/* Main Topbar Row */}
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Identity */}
          <Link href="/admin" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-md overflow-hidden bg-surface-container-lowest border border-secondary-container flex items-center justify-center p-0.5 group-hover:scale-105 transition-transform">
              <Image src="/logo.png" alt="Protein Shack" width={32} height={32} className="object-cover" priority />
            </div>
            <div className="flex flex-col">
              <span className="font-headline font-black text-base text-on-surface leading-tight">
                Protein<span className="text-primary font-black">Shack</span>
              </span>
              <span className="text-[10px] font-bold text-accent-gold uppercase tracking-wider leading-none">
                Admin CMS
              </span>
            </div>
          </Link>

          {/* Right: Actions & Lihat Toko Publik */}
          <div className="flex items-center gap-3 shrink-0">
            {/* User Greeting (Desktop) */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface-container text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              <span className="text-on-surface font-semibold max-w-[140px] truncate">
                {user?.name || 'Administrator'}
              </span>
            </div>

            {/* Button Lihat Toko Publik */}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-secondary-container hover:bg-secondary-container/80 text-on-secondary-container text-xs font-headline font-bold transition-all shadow-sm"
              title="Kunjungi Toko Publik"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Lihat Toko Publik</span>
            </Link>

            {/* Logout Button */}
            <button
              onClick={logout}
              title="Keluar Akun Admin"
              className="p-2 rounded-md text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Menu Navigasi Admin di Bawah Topbar */}
        <div className="border-t border-surface-container bg-surface-container-lowest/60">
          <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-2 overflow-x-auto scrollbar-none">
            <nav className="flex items-center gap-2 min-w-max">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-headline font-bold transition-all ${
                      isActive
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main CMS View (Full Width) */}
      <main className="flex-1 max-w-8xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
