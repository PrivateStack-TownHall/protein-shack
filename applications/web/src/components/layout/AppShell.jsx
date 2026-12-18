'use client';

import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CrumbTexture from '@/components/layout/CrumbTexture';

const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer'), {
  ssr: false,
});

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-container-low/30 text-on-surface">
        {children}
      </div>
    );
  }

  return (
    <>
      <CrumbTexture />
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  );
}
