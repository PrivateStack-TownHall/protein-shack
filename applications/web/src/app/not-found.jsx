import Link from 'next/link';
import { ArrowLeft, Dumbbell } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto text-center py-28 px-4 space-y-4">
      <div className="w-16 h-16 rounded-full bg-secondary-container text-primary mx-auto flex items-center justify-center">
        <Dumbbell className="w-8 h-8" />
      </div>
      <h1 className="font-headline font-black text-3xl text-on-surface">
        404 - Halaman Tidak Ditemukan
      </h1>
      <p className="text-xs text-on-surface-variant leading-relaxed">
        Halaman nutrisi atau katalog yang Anda cari tidak tersedia atau telah dipindahkan ke rute baru.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary font-bold text-xs shadow-md"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
