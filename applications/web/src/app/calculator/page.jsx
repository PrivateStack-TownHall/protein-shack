'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calculator, Flame, Dumbbell, Target, ArrowRight, Sparkles } from 'lucide-react';
import apiClient from '@/services/apiClient';
import ProductCard from '@/components/product/ProductCard';

const ACTIVITY_OPTIONS = [
  { value: 1.2, label: 'Sedentary (Kerja meja, jarang olahraga)' },
  { value: 1.375, label: 'Light (Olahraga ringan 1–3x / minggu)' },
  { value: 1.55, label: 'Moderate (Latihan beban/kardio 3–5x / minggu)' },
  { value: 1.725, label: 'Active (Latihan intens 6–7x / minggu)' },
  { value: 1.9, label: 'Athlete (Latihan 2x sehari / kerja fisik berat)' },
];

const GOAL_CONFIG = {
  cutting: {
    label: 'Cutting (Fat Loss)',
    desc: 'Defisit kalori terukur (-400 kcal) dengan protein tinggi untuk menjaga massa otot.',
    calorieDelta: -400,
    proteinPerKg: 2.2,
    fatRatio: 0.25,
    collections: ['Healthy Daily Routine', 'Recovery Essentials'],
  },
  maintenance: {
    label: 'Maintenance (Body Recomp)',
    desc: 'Kalori seimbang untuk menjaga komposisi tubuh, stamina, dan pemulihan harian.',
    calorieDelta: 0,
    proteinPerKg: 1.8,
    fatRatio: 0.27,
    collections: ['Healthy Daily Routine', 'Pre-Workout Essentials'],
  },
  bulking: {
    label: 'Bulking (Lean Muscle Gain)',
    desc: 'Surplus kalori terukur (+300 kcal) untuk mendukung hipertrofi dan progres angkatan.',
    calorieDelta: 300,
    proteinPerKg: 2.0,
    fatRatio: 0.25,
    collections: ['Muscle Building', 'Pre-Workout Essentials'],
  },
};

export default function CalculatorPage() {
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState(26);
  const [weight, setWeight] = useState(72);
  const [height, setHeight] = useState(174);
  const [activity, setActivity] = useState(1.55);
  const [goal, setGoal] = useState('bulking');

  const { data: prodData, isLoading } = useQuery({
    queryKey: ['products-calculator'],
    queryFn: () => apiClient.get('/products'),
  });

  const allProducts = useMemo(() => prodData?.products || [], [prodData]);

  const macros = useMemo(() => {
    const safeWeight = Math.max(30, Math.min(250, Number(weight) || 70));
    const safeHeight = Math.max(120, Math.min(230, Number(height) || 170));
    const safeAge = Math.max(15, Math.min(90, Number(age) || 25));

    // Mifflin-St Jeor Equation
    const bmr =
      gender === 'male'
        ? 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + 5
        : 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge - 161;

    const tdee = Math.round(bmr * Number(activity || 1.55));
    const cfg = GOAL_CONFIG[goal] || GOAL_CONFIG.maintenance;
    const targetCalories = Math.max(1200, tdee + cfg.calorieDelta);

    const proteinGrams = Math.round(safeWeight * cfg.proteinPerKg);
    const proteinCalories = proteinGrams * 4;

    const fatCalories = Math.round(targetCalories * cfg.fatRatio);
    const fatGrams = Math.round(fatCalories / 9);

    const remainingCalories = Math.max(200, targetCalories - proteinCalories - fatCalories);
    const carbsGrams = Math.round(remainingCalories / 4);

    const totalMacroKcal = proteinCalories + fatCalories + carbsGrams * 4;
    const proteinPct = Math.round((proteinCalories / totalMacroKcal) * 100);
    const fatPct = Math.round((fatCalories / totalMacroKcal) * 100);
    const carbsPct = Math.max(0, 100 - proteinPct - fatPct);

    return {
      bmr: Math.round(bmr),
      tdee,
      targetCalories,
      proteinGrams,
      carbsGrams,
      fatGrams,
      proteinPct,
      carbsPct,
      fatPct,
      cfg,
    };
  }, [gender, age, weight, height, activity, goal]);

  const recommendedProducts = useMemo(() => {
    const targetCols = macros.cfg.collections.map((c) => c.toLowerCase());
    const matched = allProducts.filter(
      (p) => p.goalCollection && targetCols.includes(p.goalCollection.toLowerCase())
    );
    if (matched.length >= 4) return matched.slice(0, 4);
    const remaining = allProducts.filter((p) => !matched.some((m) => m.id === p.id));
    return [...matched, ...remaining].slice(0, 4);
  }, [allProducts, macros.cfg.collections]);

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold font-headline uppercase tracking-wider">
          <Calculator className="w-3.5 h-3.5 text-primary" /> Mifflin-St Jeor Macro Engine
        </div>
        <h1 className="font-headline font-extrabold text-4xl sm:text-5xl text-on-surface tracking-tight">
          Kalkulator Protein &amp; Makro Harian
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Hitung kebutuhan kalori, protein, karbohidrat, dan lemak harian berdasarkan profil tubuh dan target latihanmu, lalu temukan suplemen yang paling tepat.
        </p>
      </div>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Form */}
        <div className="lg:col-span-6 bg-surface-container-low rounded-md p-6 sm:p-8 border border-surface-container space-y-6 shadow-sm">
          <h2 className="font-headline font-bold text-lg text-on-surface border-b border-surface-container pb-3">
            1. Profil Tubuh &amp; Aktivitas
          </h2>

          {/* Gender */}
          <div className="space-y-2">
            <label className="text-xs font-headline font-bold text-on-surface block">Jenis Kelamin</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'male', label: 'Pria' },
                { id: 'female', label: 'Wanita' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGender(g.id)}
                  className={`py-2.5 rounded-md text-xs font-headline font-bold border transition-all ${
                    gender === g.id
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-surface-container-lowest text-on-surface border-surface-container-highest hover:border-primary'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Numeric Inputs */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-headline font-bold text-on-surface block">Usia (thn)</label>
              <input
                type="number"
                min={15}
                max={90}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full text-sm px-3 py-2.5 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-headline font-bold text-on-surface block">Berat (kg)</label>
              <input
                type="number"
                min={30}
                max={250}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full text-sm px-3 py-2.5 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-headline font-bold text-on-surface block">Tinggi (cm)</label>
              <input
                type="number"
                min={120}
                max={230}
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full text-sm px-3 py-2.5 rounded-md bg-surface-container-lowest border border-surface-container-highest focus:border-primary focus:outline-none font-bold"
              />
            </div>
          </div>

          {/* Activity Level */}
          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">
              Intensitas Aktivitas Mingguan
            </label>
            <select
              value={activity}
              onChange={(e) => setActivity(Number(e.target.value))}
              className="w-full text-xs font-headline font-semibold px-3 py-3 rounded-md bg-surface-container-lowest border border-surface-container-highest text-on-surface focus:border-primary focus:outline-none"
            >
              {ACTIVITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Goal Selection */}
          <div className="space-y-2">
            <label className="text-xs font-headline font-bold text-on-surface block">Target Latihan</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {Object.entries(GOAL_CONFIG).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setGoal(key)}
                  className={`p-3 rounded-md text-left border transition-all ${
                    goal === key
                      ? 'bg-primary text-on-primary border-primary shadow-md'
                      : 'bg-surface-container-lowest text-on-surface border-surface-container-highest hover:border-primary'
                  }`}
                >
                  <p className="font-headline font-bold text-xs">{item.label}</p>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-on-surface-variant leading-relaxed pt-1">
              {macros.cfg.desc}
            </p>
          </div>
        </div>

        {/* Right: Results Dashboard */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-md p-6 sm:p-8 shadow-soft-cocoa space-y-6">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-accent-gold">
                  Target Nutrisi Harian
                </span>
                <h2 className="font-headline font-black text-3xl sm:text-4xl text-white mt-1">
                  {macros.targetCalories.toLocaleString('id-ID')} kcal / hari
                </h2>
              </div>
              <Flame className="w-10 h-10 text-accent-gold shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-white/10 rounded-md p-4">
              <div>
                <span className="text-[#ffe3d1]/80 block">Basal Metabolic Rate (BMR)</span>
                <span className="font-headline font-bold text-base text-white">
                  {macros.bmr.toLocaleString('id-ID')} kcal
                </span>
              </div>
              <div>
                <span className="text-[#ffe3d1]/80 block">Total Daily Energy (TDEE)</span>
                <span className="font-headline font-bold text-base text-white">
                  {macros.tdee.toLocaleString('id-ID')} kcal
                </span>
              </div>
            </div>

            {/* Macro Split Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-surface-container-lowest text-on-surface rounded-md p-4 text-center space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Protein ({macros.proteinPct}%)
                </span>
                <p className="font-headline font-black text-2xl text-primary">{macros.proteinGrams}g</p>
                <span className="text-[10px] text-on-surface-variant block">
                  {macros.cfg.proteinPerKg}g / kg BB
                </span>
              </div>
              <div className="bg-surface-container-lowest text-on-surface rounded-md p-4 text-center space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Karbohidrat ({macros.carbsPct}%)
                </span>
                <p className="font-headline font-black text-2xl text-on-surface">{macros.carbsGrams}g</p>
                <span className="text-[10px] text-on-surface-variant block">Energi Latihan</span>
              </div>
              <div className="bg-surface-container-lowest text-on-surface rounded-md p-4 text-center space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Lemak ({macros.fatPct}%)
                </span>
                <p className="font-headline font-black text-2xl text-on-surface">{macros.fatGrams}g</p>
                <span className="text-[10px] text-on-surface-variant block">Hormon &amp; Sendi</span>
              </div>
            </div>

            {/* Visual Ratio Bar */}
            <div className="space-y-2">
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-white/20">
                <div style={{ width: `${macros.proteinPct}%` }} className="bg-accent-gold h-full" />
                <div style={{ width: `${macros.carbsPct}%` }} className="bg-primary-fixed h-full" />
                <div style={{ width: `${macros.fatPct}%` }} className="bg-secondary-container h-full" />
              </div>
              <p className="text-[11px] text-[#ffe3d1]/90 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-accent-gold shrink-0" />
                <span>
                  1–2 serving Whey Isolate + camilan protein dapat membantu memenuhi ~{Math.min(60, macros.proteinGrams)}g dari target {macros.proteinGrams}g/hari.
                </span>
              </p>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-md p-5 border border-surface-container flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs">
              <Target className="w-5 h-5 text-primary shrink-0" />
              <span className="text-on-surface-variant">
                Ingin sekalian merakit paket hemat sesuai target <strong className="text-on-surface">{macros.cfg.label}</strong>?
              </span>
            </div>
            <Link
              href="/bundles"
              className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-headline font-bold text-xs shrink-0 hover:bg-primary-container transition-colors flex items-center gap-1.5"
            >
              <span>Buka Stack Builder</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Live Product Recommendations */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-1">
              <Sparkles className="w-3.5 h-3.5 text-accent-gold" /> Rekomendasi Sesuai Target
            </div>
            <h2 className="font-headline font-extrabold text-2xl sm:text-3xl text-on-surface">
              Produk Pilihan untuk {macros.cfg.label}
            </h2>
          </div>
          <Link
            href={`/products?collection=${encodeURIComponent(macros.cfg.collections[0])}`}
            className="text-xs font-headline font-bold text-primary hover:underline flex items-center gap-1"
          >
            <span>Lihat Semua Koleksi Terkait</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-96 rounded-md bg-surface-container animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
