'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  User as UserIcon,
  Shield,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';

export default function Navbar() {
  const pathname = usePathname();
  const { user, role, logout } = useAuthStore();
  const { getTotalItemCount, openDrawer } = useCartStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalCount = getTotalItemCount();

  const mainCategories = [
    { label: 'Shop All', href: '/products' },
    { label: 'Supplements', href: '/products?category=protein-muscle-building' },
    { label: 'Snacks & Nutrition', href: '/products?category=healthy-snacks-energy' },
    { label: 'Hydration', href: '/products?category=hydration-recovery' },
    { label: 'Accessories', href: '/products?category=gym-accessories' },
    { label: 'Stack Builder', href: '/bundles' },
    { label: 'Calculator', href: '/calculator' },
    { label: 'Journal', href: '/blog' },
  ];

  return (
    <nav className="sticky top-0 w-full z-40 bg-surface/95 backdrop-blur-xl border-b border-surface-container-low transition-all">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo & Tagline */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-11 h-11 rounded-md overflow-hidden shadow-sm border border-secondary-container bg-surface-container-lowest flex items-center justify-center group-hover:scale-105 transition-transform">
            <Image
              src="/logo.png"
              alt="Protein Shack Logo"
              width={44}
              height={44}
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-extrabold text-xl sm:text-2xl text-on-surface tracking-tight leading-none">
              Protein<span className="text-primary font-black">Shack</span>
            </span>
            <span className="text-[10px] uppercase font-bold text-primary tracking-widest leading-none mt-1">
              Fuel Your Gains
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <div className="hidden xl:flex items-center gap-6">
          {mainCategories.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-headline text-xs font-bold transition-colors hover:text-primary relative py-1 ${
                  isActive ? 'text-primary font-extrabold' : 'text-on-surface-variant'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Action Icons & Auth */}
        <div className="flex items-center gap-3">
          {/* Admin CMS Pill */}
          {role === 'ADMIN' && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-gold/20 text-on-surface text-xs font-bold font-headline border border-accent-gold/40 hover:bg-accent-gold/30 transition-all"
            >
              <Shield className="w-3.5 h-3.5 text-accent-gold" />
              <span>Admin CMS</span>
            </Link>
          )}

          {/* User Account Button */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/member"
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface-container hover:bg-surface-container-high transition-colors text-xs font-semibold text-on-surface"
              >
                <div className="w-6 h-6 rounded-md bg-primary text-on-primary flex items-center justify-center font-bold text-[10px]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden lg:inline">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={logout}
                title="Log out"
                className="p-2 rounded-md text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-bold font-headline px-4 py-2 rounded-md border border-primary/20 text-primary hover:bg-primary/5 transition-colors"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          {/* Cart Drawer Trigger Button */}
          <button
            onClick={openDrawer}
            className="relative p-2.5 rounded-md bg-primary text-on-primary hover:scale-105 active:scale-95 transition-all shadow-md shadow-primary/20"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-accent-gold text-on-surface font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-surface animate-bounce">
                {totalCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="xl:hidden p-2 rounded-md border border-surface-container-highest text-on-surface hover:bg-surface-container transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-surface-container bg-surface px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {mainCategories.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-md text-xs font-headline font-bold ${
                  pathname === link.href
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/new-arrivals"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md text-xs font-headline font-bold bg-secondary-container text-on-secondary-container col-span-2 text-center"
            >
              ⚡ New Arrivals & Restocks
            </Link>
          </div>
        </div>
      )}

      {/* Subcategory Navigation Bar */}
      <div className="border-t border-surface-container-low bg-surface-container-low/50 hidden md:block">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between text-[11px] font-headline font-semibold text-on-surface-variant overflow-x-auto scrollbar-none gap-6">
          <span className="text-primary font-bold shrink-0">🎯 Goal Collections:</span>
          <Link href="/products?collection=Muscle Building" className="hover:text-primary transition-colors shrink-0">
            Muscle Building
          </Link>
          <Link href="/products?collection=Pre-Workout Essentials" className="hover:text-primary transition-colors shrink-0">
            Pre-Workout Essentials
          </Link>
          <Link href="/products?collection=Recovery Essentials" className="hover:text-primary transition-colors shrink-0">
            Recovery Essentials
          </Link>
          <Link href="/products?collection=Healthy Daily Routine" className="hover:text-primary transition-colors shrink-0">
            Healthy Daily Routine
          </Link>
          <Link href="/products?collection=Gym Starter Kit" className="hover:text-primary transition-colors shrink-0">
            Gym Starter Kit
          </Link>
          <Link href="/products?collection=On-the-Go Nutrition" className="hover:text-primary transition-colors shrink-0">
            On-the-Go Nutrition
          </Link>
          <Link href="/new-arrivals" className="text-primary font-bold hover:underline shrink-0">
            ⚡ New Arrivals & Drops
          </Link>
        </div>
      </div>
    </nav>
  );
}
