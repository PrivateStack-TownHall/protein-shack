'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import GrainTexture from '@/components/layout/GrainTexture';
import apiClient from '@/services/apiClient';
import { useCartStore } from '@/stores/useCartStore';

const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer'), {
  ssr: false,
});

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  useEffect(() => {
    let active = true;
    apiClient
      .get('/settings/public')
      .then((res) => {
        if (active && res?.settings) {
          useCartStore.getState().setRules(res.settings);
        }
      })
      .catch(() => {
        // Keep default public rules if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  if (isAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-container-low/30 text-on-surface">
        {children}
      </div>
    );
  }

  return (
    <>
      <GrainTexture />
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  );
}
