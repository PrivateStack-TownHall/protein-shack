import { Dumbbell } from 'lucide-react';

export default function ProteinBadge({ grams }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffdf9b] text-[#553000] font-headline font-extrabold text-xs tracking-tight shadow-sm">
      <Dumbbell className="w-3.5 h-3.5 text-[#8f5200]" />
      <span>{grams}g Protein</span>
    </span>
  );
}
