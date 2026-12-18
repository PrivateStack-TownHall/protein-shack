'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Package, MapPin, LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

export default function MemberLayout({ children }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const links = [
    { label: 'Ringkasan Akun', href: '/member', icon: User },
    { label: 'Riwayat Pesanan', href: '/member/orders', icon: Package },
    { label: 'Buku Alamat', href: '/member/addresses', icon: MapPin },
  ];

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-surface-container-low p-6 rounded-md border border-surface-container space-y-6">
          <div className="flex items-center gap-3 border-b border-surface-container pb-4">
            <div className="w-12 h-12 rounded-md bg-primary text-on-primary flex items-center justify-center font-bold text-lg">
              {user?.name?.charAt(0).toUpperCase() || 'M'}
            </div>
            <div className="min-w-0">
              <h2 className="font-headline font-bold text-sm text-on-surface truncate">{user?.name}</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container uppercase">
                {user?.role || 'MEMBER'}
              </span>
            </div>
          </div>

          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-md text-xs font-headline font-bold transition-all ${
                    isActive
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-xs font-headline font-bold text-error hover:bg-error-container/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar Akun</span>
            </button>
          </nav>
        </aside>

        {/* Content */}
        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
