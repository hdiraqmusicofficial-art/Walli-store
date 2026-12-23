import React, { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { CategoryId, Product } from '../types';
import { CATEGORIES, PRODUCTS } from '../data/storeData';
import { ProductCard } from './ProductCard';

interface CategoriesViewProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
}

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'rating';

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
}) => {
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  const filterTabs: { id: CategoryId; label: string }[] = [
    { id: 'all', label: 'الكل' },
    ...CATEGORIES,
  ];

  const filteredProducts = useMemo(() => {
    const base = PRODUCTS.filter((p) => {
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'special_offers') return Boolean(p.isSpecialOffer);
      return p.category === selectedCategory;
    });

    return [...base].sort((a, b) => {
      if (sortBy === 'price_asc') return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
      if (sortBy === 'price_desc') return (b.price ?? -1) - (a.price ?? -1);
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
    });
  }, [selectedCategory, sortBy]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">تصفح الأقسام</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            {filteredProducts.length} منتج متاح للتوصيل الفوري في العراق
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-[#090a0e] border border-sky-400/20 px-3 py-2">
          <ArrowUpDown className="w-4 h-4 text-sky-400 shrink-0" />
          <select
            aria-label="ترتيب المنتجات"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="bg-transparent text-xs sm:text-sm font-medium text-white focus:outline-none cursor-pointer"
          >
            <option value="featured" className="bg-[#090a0e]">الأكثر تميزاً</option>
            <option value="price_asc" className="bg-[#090a0e]">السعر: الأقل أولاً</option>
            <option value="price_desc" className="bg-[#090a0e]">السعر: الأعلى أولاً</option>
            <option value="rating" className="bg-[#090a0e]">الأعلى تقييماً</option>
          </select>
        </div>
      </div>

      {/* Category Segmented Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterTabs.map((tab) => {
          const active = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectCategory(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-all ${
                active
                  ? 'bg-[#0077ff] border-sky-400 text-white shadow-[0_4px_14px_rgba(0,119,255,0.4)]'
                  : 'bg-[#090a0e] border-sky-400/20 text-slate-300 hover:text-white hover:border-sky-400/45'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl bg-[#090a0e] border border-sky-400/20 p-8 text-center space-y-3">
          <p className="text-sm sm:text-base font-bold text-white">
            لا توجد منتجات في هذا القسم حالياً
          </p>
          <p className="text-xs sm:text-sm text-slate-400">
            يمكنك تصفح جميع المنتجات المتوفرة حالياً في المتجر.
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="px-5 py-2.5 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white text-xs sm:text-sm font-bold transition-colors"
          >
            عرض جميع المنتجات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
};
