import React from 'react';
import { MessageCircle, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types';
import { INSTAGRAM_ORDER_URL, formatIQD } from '../data/storeData';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onAddToCart,
  compact = false,
}) => {
  const hasPrice = typeof product.price === 'number';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      className="group relative flex flex-col rounded-2xl bg-[#090a0e]/92 backdrop-blur-sm border border-white/12 hover:border-sky-400/50 p-2 sm:p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.85)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
    >
      {/* Image Box */}
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#06070a] mb-2">
        <ProductMedia product={product} />

        {/* Discount Badge (only when real discount exists) */}
        {product.discountPercent ? (
          <span
            dir="ltr"
            className="absolute top-1.5 left-1.5 z-10 rounded-full bg-[#0077ff] px-2 py-0.5 text-[10px] sm:text-xs font-bold text-white shadow-[0_2px_10px_rgba(0,119,255,0.5)] tabular-nums"
          >
            -{product.discountPercent}%
          </span>
        ) : null}
      </div>

      {/* Product Title */}
      <h3
        className={`font-bold text-white truncate leading-snug ${
          compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
        }`}
      >
        {product.name}
      </h3>

      {/* Rating & Stock Row */}
      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-300 tabular-nums">
        <div className="flex items-center gap-1">
          <span className="font-semibold text-white">{product.rating.toFixed(1)}</span>
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
        </div>
        {typeof product.stockCount === 'number' && product.stockCount > 0 && (
          <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-400 whitespace-nowrap">
            متوفر: {product.stockCount}
          </span>
        )}
      </div>

      {/* Price & Quick Add / Instagram Inquiry Button */}
      <div className="mt-2 flex items-end justify-between gap-1 pt-0.5">
        <div className="flex flex-col min-w-0">
          {hasPrice ? (
            <span
              dir="ltr"
              className={`font-latin font-bold text-sky-400 tabular-nums whitespace-nowrap ${
                compact ? 'text-[10px] sm:text-sm' : 'text-sm sm:text-base'
              }`}
            >
              {formatIQD(product.price)}
            </span>
          ) : (
            <span
              className={`font-bold text-sky-400 whitespace-nowrap ${
                compact ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'
              }`}
            >
              تواصل للسعر
            </span>
          )}
          {product.oldPrice ? (
            <span
              dir="ltr"
              className="font-latin text-[11px] sm:text-xs text-slate-400 line-through decoration-slate-400/90 tabular-nums whitespace-nowrap"
            >
              {formatIQD(product.oldPrice)}
            </span>
          ) : (
            <span className="text-[9px] text-transparent select-none" aria-hidden="true">
              -
            </span>
          )}
        </div>

        {hasPrice ? (
          <button
            type="button"
            onClick={(e) => onAddToCart(product, e)}
            aria-label={`إضافة ${product.name} إلى السلة`}
            className={`shrink-0 rounded-lg bg-[#0077ff] hover:bg-[#008cff] active:scale-95 text-white flex items-center justify-center shadow-[0_4px_14px_rgba(0,119,255,0.45)] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              compact ? 'w-7 h-7 sm:w-10 sm:h-10' : 'w-9 h-9 sm:w-10 sm:h-10'
            }`}
          >
            <ShoppingCart className={compact ? 'w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]' : 'w-4 h-4 sm:w-[18px] sm:h-[18px]'} />
          </button>
        ) : (
          <a
            href={INSTAGRAM_ORDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`استفسار عن سعر ${product.name} عبر إنستغرام`}
            className={`shrink-0 rounded-lg bg-[#0d2247] hover:bg-sky-500/25 border border-sky-400/40 active:scale-95 text-sky-300 flex items-center justify-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              compact ? 'w-7 h-7 sm:w-10 sm:h-10' : 'w-9 h-9 sm:w-10 sm:h-10'
            }`}
          >
            <MessageCircle className={compact ? 'w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]' : 'w-4 h-4 sm:w-[18px] sm:h-[18px]'} />
          </a>
        )}
      </div>
    </div>
  );
};
