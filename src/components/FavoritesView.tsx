import React from 'react';
import { Heart, MessageCircle, ShoppingCart, Trash2 } from 'lucide-react';
import { Product } from '../types';
import { INSTAGRAM_ORDER_URL, PRODUCTS, formatIQD } from '../data/storeData';
import { ProductMedia } from './ProductMedia';

interface FavoritesViewProps {
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
  onBrowseStore: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteIds,
  onToggleFavorite,
  onSelectProduct,
  onAddToCart,
  onBrowseStore,
}) => {
  const favoriteProducts = PRODUCTS.filter((p) => favoriteIds.includes(p.id));

  if (favoriteProducts.length === 0) {
    return (
      <div className="max-w-md mx-auto rounded-3xl bg-[#090a0e] border border-sky-400/20 p-8 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/10 border border-rose-400/25 flex items-center justify-center text-rose-400">
          <Heart className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-white">قائمة المفضلة فارغة</h2>
        <p className="text-sm text-slate-400">
          اضغط على أيقونة القلب داخل صفحة أي منتج لحفظه والرجوع إليه بسهولة لاحقاً.
        </p>
        <button
          type="button"
          onClick={onBrowseStore}
          className="px-6 py-3 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white font-bold text-sm transition-colors"
        >
          استكشاف المنتجات
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white">المفضلة</h1>
        <span className="text-xs sm:text-sm text-sky-400 font-semibold tabular-nums">
          {favoriteProducts.length} منتج محفوظ
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {favoriteProducts.map((product) => (
          <div
            key={product.id}
            onClick={() => onSelectProduct(product)}
            className="flex items-center gap-3.5 rounded-2xl bg-[#090a0e] border border-sky-400/20 hover:border-sky-400/45 p-3 cursor-pointer transition-all"
          >
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#06070a] shrink-0">
              <ProductMedia product={product} />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-white truncate">{product.name}</h3>
              <p
                dir={typeof product.price === 'number' ? 'ltr' : 'rtl'}
                className="font-latin text-sm font-bold text-sky-400 mt-1 tabular-nums text-right"
              >
                {formatIQD(product.price)}
              </p>
              <div className="mt-2 flex items-center gap-2">
                {typeof product.price === 'number' ? (
                  <button
                    type="button"
                    onClick={(e) => onAddToCart(product, e)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0077ff] hover:bg-[#008cff] text-white text-xs font-bold"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>أضف للسلة</span>
                  </button>
                ) : (
                  <a
                    href={INSTAGRAM_ORDER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d2247] hover:bg-sky-500/20 border border-sky-400/35 text-sky-300 text-xs font-bold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>تواصل للسعر</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(product.id);
                  }}
                  aria-label="إزالة من المفضلة"
                  className="p-1.5 rounded-lg bg-slate-800/80 text-slate-300 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
