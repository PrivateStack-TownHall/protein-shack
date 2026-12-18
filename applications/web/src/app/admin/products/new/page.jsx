'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Loader2, Dumbbell, Upload, Images, X } from 'lucide-react';
import Link from 'next/link';
import apiClient from '@/services/apiClient';

const productSchema = z.object({
  name: z.string().min(3, 'Nama produk minimal 3 karakter'),
  slug: z.string().optional(),
  brand: z.string().default('Protein Shack Labs'),
  subCategory: z.string().optional(),
  categoryId: z.string().min(1, 'Pilih kategori utama'),
  price: z.coerce.number().min(1000, 'Harga minimal Rp 1.000'),
  compareAtPrice: z.coerce.number().optional(),
  stock: z.coerce.number().min(0).default(50),
  image: z.string().optional(),
  badgeText: z.string().optional(),
  servingSize: z.string().optional(),
  servingsPerContainer: z.coerce.number().optional(),
  weight: z.string().optional(),
  flavor: z.string().optional(),
  goalCollection: z.string().optional(),
  protein: z.coerce.number().min(0).default(0),
  calories: z.coerce.number().min(0).default(0),
  carbs: z.coerce.number().min(0).default(0),
  fat: z.coerce.number().min(0).default(0),
  sugar: z.coerce.number().min(0).default(0),
  dietaryTags: z.string().default('100% Authentic, Lab-Tested'),
  description: z.string().min(10, 'Deskripsi minimal 10 karakter'),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
});

export default function AdminNewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Multer Multiple Image Upload States
  const [primaryFile, setPrimaryFile] = useState(null);
  const [primaryPreview, setPrimaryPreview] = useState('');
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.get('/categories'),
  });

  const categories = catData?.categories || [];

  const goalCollections = [
    'Muscle Building',
    'Pre-Workout Essentials',
    'Recovery Essentials',
    'Healthy Daily Routine',
    'Gym Starter Kit',
    'On-the-Go Nutrition',
  ];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      brand: 'Protein Shack Labs',
      stock: 50,
      protein: 25,
      calories: 120,
      carbs: 2,
      fat: 1,
      sugar: 0,
      dietaryTags: '100% Authentic, Lab-Tested, BPOM Verified',
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
    },
  });

  const handlePrimaryFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPrimaryFile(file);
      setPrimaryPreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setGalleryFiles((prev) => [...prev, ...files]);
      const newPreviews = files.map((f) => URL.createObjectURL(f));
      setGalleryPreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeGalleryFile = (index) => {
    setGalleryFiles((prev) => prev.filter((_, idx) => idx !== index));
    setGalleryPreviews((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');

    try {
      // Use FormData to support Multer file uploads
      const formData = new FormData();

      Object.entries(data).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          formData.append(key, val);
        }
      });

      // Append primary file
      if (primaryFile) {
        formData.append('image', primaryFile);
      }

      // Append multiple gallery files
      galleryFiles.forEach((file) => {
        formData.append('gallery', file);
      });

      const res = await apiClient.post('/admin/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.success) {
        router.push('/admin/products');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menambahkan produk.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface p-6 sm:p-8 rounded border border-surface-container space-y-6 shadow-sm">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog CMS
        </Link>
        <h1 className="font-headline font-black text-2xl text-on-surface">
          Tambah Produk Suplemen / Perlengkapan Baru
        </h1>
        <p className="text-xs text-on-surface-variant">
          Input spesifikasi produk suplemen olahraga, nutrisi, atau aksesoris gym ke sistem database.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded bg-error-container/60 border border-error/20 text-xs text-error font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-headline font-bold text-on-surface">Nama Produk *</label>
            <input
              type="text"
              {...register('name')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="Contoh: Gold Standard 100% Whey Isolate 5 lbs"
            />
            {errors.name && <p className="text-[11px] text-error">{errors.name.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Brand / Produsen *</label>
            <input
              type="text"
              {...register('brand')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="Contoh: Protein Shack Labs"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Kategori Utama *</label>
            <select
              {...register('categoryId')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
            >
              <option value="">Pilih Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="text-[11px] text-error">{errors.categoryId.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Subkategori</label>
            <input
              type="text"
              {...register('subCategory')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="Contoh: Whey Isolate, Creatine Monohydrate, Protein Shaker"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Goal / Target Collection</label>
            <select
              {...register('goalCollection')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
            >
              <option value="">Pilih Target Latihan</option>
              {goalCollections.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Harga Jual (IDR) *</label>
            <input
              type="number"
              {...register('price')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="980000"
            />
            {errors.price && <p className="text-[11px] text-error">{errors.price.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Harga Coret / MSRP (IDR)</label>
            <input
              type="number"
              {...register('compareAtPrice')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="1150000"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Stok Gudang *</label>
            <input
              type="number"
              {...register('stock')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Highlight Badge Text</label>
            <input
              type="text"
              {...register('badgeText')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="cth: 27g Protein • Ultra Isolate"
            />
          </div>
        </div>

        {/* Multiple Image Upload with Multer */}
        <div className="p-4 rounded bg-surface-container-low border border-surface-container space-y-4">
          <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
            <Images className="w-4 h-4" /> Upload Foto Produk (Multer Package)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Primary Image Upload */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface block">Foto Utama Produk *</label>
              <div className="flex items-center gap-3">
                <label className="flex-1 flex flex-col items-center justify-center p-4 border-2 border-dashed border-outline-variant/60 rounded hover:border-primary cursor-pointer bg-surface-container-lowest transition-colors">
                  <Upload className="w-6 h-6 text-on-surface-variant mb-1" />
                  <span className="text-[11px] font-bold text-primary">Pilih Foto Utama</span>
                  <span className="text-[10px] text-on-surface-variant">PNG, JPG, WebP max 5MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePrimaryFileChange}
                    className="hidden"
                  />
                </label>
                {primaryPreview && (
                  <div className="w-20 h-20 rounded overflow-hidden border border-surface-container flex-shrink-0 bg-white">
                    <img src={primaryPreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              <div className="pt-1">
                <span className="text-[10px] text-on-surface-variant block mb-1">Atau masukkan URL Foto Langsung:</span>
                <input
                  type="url"
                  {...register('image')}
                  className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                  placeholder="https://..."
                />
              </div>
            </div>

            {/* Multiple Gallery Images Upload */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface block">Foto Galeri Tambahan (Multiple Images)</label>
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-outline-variant/60 rounded hover:border-primary cursor-pointer bg-surface-container-lowest transition-colors">
                <Images className="w-6 h-6 text-on-surface-variant mb-1" />
                <span className="text-[11px] font-bold text-primary">Upload Multiple Foto</span>
                <span className="text-[10px] text-on-surface-variant">Pilih beberapa file sekaligus</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleGalleryFilesChange}
                  className="hidden"
                />
              </label>

              {galleryPreviews.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {galleryPreviews.map((src, idx) => (
                    <div key={idx} className="relative w-14 h-14 rounded overflow-hidden border border-surface-container">
                      <img src={src} alt="Gallery" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeGalleryFile(idx)}
                        className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded p-1 hover:bg-error transition-colors"
                        title="Hapus foto"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Specifications & Serving Details */}
        <div className="p-4 rounded bg-surface-container-low border border-surface-container space-y-4">
          <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-primary">
            Spesifikasi Takaran & Suplemen
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Ukuran Serving</label>
              <input
                type="text"
                {...register('servingSize')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                placeholder="1 Scoop (32g)"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Jumlah Servings</label>
              <input
                type="number"
                {...register('servingsPerContainer')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                placeholder="70"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Berat / Netto</label>
              <input
                type="text"
                {...register('weight')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                placeholder="5 lbs (2.27 kg)"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Rasa / Varian</label>
              <input
                type="text"
                {...register('flavor')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
                placeholder="Double Dark Chocolate"
              />
            </div>
          </div>
        </div>

        {/* Macro Profile */}
        <div className="p-4 rounded bg-surface-container-low border border-surface-container space-y-4">
          <h3 className="font-headline font-bold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
            <Dumbbell className="w-4 h-4" /> Profil Makronutrisi per Takaran
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Protein (g)</label>
              <input
                type="number"
                step="0.1"
                {...register('protein')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Kalori (kcal)</label>
              <input
                type="number"
                {...register('calories')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Karbo (g)</label>
              <input
                type="number"
                step="0.1"
                {...register('carbs')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Lemak (g)</label>
              <input
                type="number"
                step="0.1"
                {...register('fat')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface">Gula (g)</label>
              <input
                type="number"
                step="0.1"
                {...register('sugar')}
                className="w-full text-xs p-2 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Description & Tags */}
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Dietary & Safety Tags (Pisahkan koma)</label>
            <input
              type="text"
              {...register('dietaryTags')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="Whey Isolate, 0g Added Sugar, Low Lactose, BCAA 6.2g"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface">Deskripsi Produk & Petunjuk Penggunaan *</label>
            <textarea
              rows={4}
              {...register('description')}
              className="w-full text-xs p-3 rounded bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none"
              placeholder="Tuliskan formula, manfaat latihan, dan cara konsumsi (cth: campur 1 scoop dengan 300ml air dingin)..."
            />
            {errors.description && <p className="text-[11px] text-error">{errors.description.message}</p>}
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-headline font-bold text-on-surface">
              <input type="checkbox" {...register('isFeatured')} className="accent-primary" />
              <span>Tampilkan di Featured Home</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-headline font-bold text-on-surface">
              <input type="checkbox" {...register('isBestSeller')} className="accent-primary" />
              <span>Tandai sebagai Best Seller</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-headline font-bold text-on-surface">
              <input type="checkbox" {...register('isNewArrival')} className="accent-primary" />
              <span>Tandai sebagai New Arrival</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3.5 rounded bg-primary text-on-primary font-headline font-bold text-xs shadow-md hover:bg-primary-container transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Simpan Produk ke Katalog CMS</span>}
        </button>
      </form>
    </div>
  );
}
