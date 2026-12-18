import Link from 'next/link';
import { ArrowLeft, Cookie } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto text-center py-28 px-4 space-y-4">
      <div className="w-16 h-16 rounded-full bg-secondary-container text-primary mx-auto flex items-center justify-center">
        <Cookie className="w-8 h-8" />
      </div>
      <h1 className="font-headline font-black text-3xl text-on-surface">
        404 - Halaman Tidak Ditemukan
      </h1>
      <p className="text-xs text-on-surface-variant leading-relaxed">
        Sepertinya remahan biskuit tersesat di dapur! Halaman yang Anda cari tidak ada atau telah dipindahkan ke menu lain.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary font-bold text-xs shadow-md"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dapur Utama
        </Link>
      </div>
    </div>
  );
}
