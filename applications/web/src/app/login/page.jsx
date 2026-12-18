'use client';

import { Suspense, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail, Loader2, ShieldCheck, UserCheck, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';
import apiClient from '@/services/apiClient';

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Kata sandi diperlukan'),
});

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');

  const { login } = useAuthStore();
  const { items } = useCartStore();

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = useCallback(async (data) => {
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await apiClient.post('/auth/login', data);
      if (res.success && res.token) {
        login(res.user, res.token);

        // Sync local guest cart items to backend if any
        if (items.length > 0) {
          try {
            await apiClient.post('/cart/sync', { guestItems: items });
          } catch {
            // Non-critical
          }
        }

        // Redirect based on role or callbackUrl
        if (res.user.role === 'ADMIN') {
          router.push(callbackUrl || '/admin');
        } else {
          router.push(callbackUrl || '/member');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login gagal. Periksa kembali email dan password.');
    } finally {
      setLoading(false);
    }
  }, [items, login, router, callbackUrl]);

  const handleQuickFill = useCallback((email, password) => {
    setValue('email', email);
    setValue('password', password);
  }, [setValue]);

  return (
    <div className="bg-surface-container-low p-8 rounded border border-surface-container space-y-6 shadow-sm">
      {errorMsg && (
        <div className="p-3.5 rounded bg-error-container/60 border border-error/20 text-xs text-error font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-headline font-bold text-on-surface">Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              {...register('email')}
              className="w-full text-xs pl-10 pr-4 py-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="nama@email.com"
            />
          </div>
          {errors.email && <p className="text-[11px] text-error">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-headline font-bold text-on-surface">Kata Sandi</label>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              {...register('password')}
              className="w-full text-xs pl-10 pr-4 py-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="••••••••"
            />
          </div>
          {errors.password && <p className="text-[11px] text-error">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded bg-primary hover:bg-primary-container text-on-primary font-headline font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>Masuk ke Akun</span>
        </button>
      </form>

      {/* Demo Credentials Quick Fill */}
      <div className="pt-4 border-t border-surface-container space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
          Akun Demo Siap Uji Coba:
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleQuickFill('admin@prosha.com', 'admin123')}
            className="p-2 rounded bg-surface-container border border-surface-container-high hover:border-primary text-left transition-colors"
          >
            <div className="flex items-center gap-1 font-bold text-on-surface text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Admin Portal
            </div>
            <span className="text-[10px] text-on-surface-variant block truncate">admin@prosha.com</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickFill('alan.chan@prosha.com', 'alan123')}
            className="p-2 rounded bg-surface-container border border-surface-container-high hover:border-primary text-left transition-colors"
          >
            <div className="flex items-center gap-1 font-bold text-on-surface text-[11px]">
              <UserCheck className="w-3.5 h-3.5 text-primary" /> Member (Alan Chan)
            </div>
            <span className="text-[10px] text-on-surface-variant block truncate">alan.chan@prosha.com</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> Autentikasi Pengguna
        </div>
        <h1 className="font-headline font-black text-3xl text-on-surface">
          Masuk ke Akun
        </h1>
        <p className="text-xs text-on-surface-variant">
          Kelola pesanan suplemen, pantau resi, dan nikmati diskon member.
        </p>
      </div>

      <Suspense fallback={<div className="h-64 rounded bg-surface-container animate-pulse" />}>
        <LoginForm />
      </Suspense>

      <p className="text-center text-xs text-on-surface-variant">
        Belum punya akun?{' '}
        <Link href="/register" className="font-headline font-bold text-primary hover:underline">
          Daftar Member Baru
        </Link>
      </p>
    </div>
  );
}
