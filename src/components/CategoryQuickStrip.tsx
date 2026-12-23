import React from 'react';
import { Gamepad2, Gift, Headphones, Home, Smartphone } from 'lucide-react';
import { CATEGORIES } from '../data/storeData';
import { CategoryId } from '../types';

interface CategoryQuickStripProps {
  activeCategory: CategoryId;
  onSelectCategory: (categoryId: CategoryId) => void;
}

export const CategoryQuickStrip: React.FC<CategoryQuickStripProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  const iconForCategory = (id: string) => {
    switch (id) {
      case 'special_offers':
        return <Gift className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.65)]" />;
      case 'phones_accessories':
        return <Smartphone className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.65)]" />;
      case 'home_kitchen':
        return <Home className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.65)]" />;
      case 'gaming':
        return <Gamepad2 className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.65)]" />;
      case 'electronics':
      default:
        return <Headphones className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400 drop-shadow-[0_0_10px_rgba(56,189,248,0.65)]" />;
    }
  };

  return (
    <section aria-label="الأقسام السريعة" className="w-full">
      <div className="grid grid-cols-5 gap-2 sm:gap-4">
        {CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`group flex flex-col items-center justify-start gap-1.5 sm:gap-2 rounded-2xl p-2 sm:p-3.5 border transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isSelected
                  ? 'bg-sky-500/15 border-sky-400/70 shadow-[0_6px_22px_rgba(14,165,233,0.22)]'
                  : 'bg-[#090a0e]/90 backdrop-blur-sm border-white/12 hover:border-sky-400/45 hover:bg-[#11131a]'
              }`}
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#050608]/95 border border-white/10 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                {iconForCategory(cat.id)}
              </div>
              <span className="text-[10px] sm:text-xs font-semibold text-slate-100 text-center leading-tight line-clamp-2">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
