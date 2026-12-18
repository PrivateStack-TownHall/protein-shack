'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail, User, Phone, Loader2, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/services/apiClient';

const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().min(8, 'Nomor telepon minimal 8 digit'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = useCallback(async (data) => {
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await apiClient.post('/auth/register', data);
      if (res.success && res.token) {
        login(res.user, res.token);
        router.push('/member');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Pendaftaran gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [login, router]);

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-primary" /> Join Protein Shack Club
        </div>
        <h1 className="font-headline font-black text-3xl text-on-surface">
          Daftar Member Baru
        </h1>
        <p className="text-xs text-on-surface-variant">
          Dapatkan diskon eksklusif, simpan buku alamat pengiriman, dan lacak pesanan Anda secara live.
        </p>
      </div>

      <div className="bg-surface-container-low p-8 rounded border border-surface-container space-y-6 shadow-sm">
        {errorMsg && (
          <div className="p-3.5 rounded bg-error-container/60 border border-error/20 text-xs text-error font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Nama Lengkap</label>
            <div className="relative">
              <User className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                {...register('name')}
                className="w-full text-xs pl-10 pr-4 py-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                placeholder="Nama Anda"
              />
            </div>
            {errors.name && <p className="text-[11px] text-error">{errors.name.message}</p>}
          </div>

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
            <label className="text-xs font-headline font-bold text-on-surface">Nomor WhatsApp / HP</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                {...register('phone')}
                className="w-full text-xs pl-10 pr-4 py-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                placeholder="08123456789"
              />
            </div>
            {errors.phone && <p className="text-[11px] text-error">{errors.phone.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Kata Sandi (Password)</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                {...register('password')}
                className="w-full text-xs pl-10 pr-4 py-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                placeholder="Minimal 6 karakter"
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
            <span>Daftar Sekarang</span>
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-on-surface-variant">
        Sudah memiliki akun?{' '}
        <Link href="/login" className="font-headline font-bold text-primary hover:underline">
          Masuk ke Akun
        </Link>
      </p>
    </div>
  );
}
