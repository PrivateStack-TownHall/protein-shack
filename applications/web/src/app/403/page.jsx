import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function ForbiddenPage() {
  return (
    <div className="max-w-md mx-auto text-center py-28 px-4 space-y-4">
      <div className="w-16 h-16 rounded-full bg-error-container text-error mx-auto flex items-center justify-center">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h1 className="font-headline font-black text-3xl text-on-surface">
        403 - Akses Ditolak
      </h1>
      <p className="text-xs text-on-surface-variant leading-relaxed">
        Halaman ini dilindungi oleh Role-Based Access Control (RBAC). Akun Anda tidak memiliki hak akses Administrator untuk membuka halaman backoffice ini.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary font-bold text-xs shadow-md"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Halaman Utama
        </Link>
      </div>
    </div>
  );
}
