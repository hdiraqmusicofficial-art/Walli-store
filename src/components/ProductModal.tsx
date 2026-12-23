import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, Heart, MessageCircle, Minus, Plus, ShieldCheck, ShoppingCart, Star, Truck, X } from 'lucide-react';
import { Product } from '../types';
import { INSTAGRAM_ORDER_URL, formatIQD } from '../data/storeData';
import { ProductMedia } from './ProductMedia';

interface ProductModalProps {
  product: Product | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedVariant(product.variants?.[0]);
      setJustAdded(false);
    }
  }, [product]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, quantity, selectedVariant);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#090a0e] border border-sky-400/25 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden flex justify-center pt-3">
          <div className="w-10 h-1.5 rounded-full bg-slate-700" />
        </div>

        {/* Close & Favorite Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3 bg-[#090a0e]/90 backdrop-blur-md border-b border-sky-400/10">
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-10 h-10 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <span className="text-sm font-semibold text-slate-200 truncate max-w-[60%]">
            تفاصيل المنتج
          </span>

          <button
            type="button"
            onClick={() => onToggleFavorite(product.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
              isFavorite
                ? 'bg-rose-500/20 border-rose-400/40 text-rose-400'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-rose-400'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
          {/* Media */}
          <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/15 bg-[#06070a]">
            <ProductMedia product={product} />
            {product.discountPercent ? (
              <span
                dir="ltr"
                className="absolute top-3 left-3 rounded-full bg-[#0077ff] px-2.5 py-1 text-xs font-bold text-white shadow-lg tabular-nums"
              >
                -{product.discountPercent}%
              </span>
            ) : null}
          </div>

          {/* Info & Purchase Module */}
          <div className="flex flex-col gap-4">
            <div>
              {product.englishName && (
                <p dir="ltr" className="font-latin text-xs text-sky-400/90 font-medium mb-1">
                  {product.englishName}
                </p>
              )}
              <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                {product.name}
              </h2>
              <div className="mt-2 flex items-center gap-3 text-sm text-slate-300">
                <span className="flex items-center gap-1 tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <strong className="text-white">{product.rating.toFixed(1)}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-xs text-slate-400 tabular-nums">{product.reviewsCount} تقييم</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-xs text-emerald-400 font-semibold">
                  {typeof product.stockCount === 'number'
                    ? `متوفر في المخزن (العدد: ${product.stockCount})`
                    : 'متوفر في المخزن'}
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 py-2 border-y border-sky-400/10">
              {typeof product.price === 'number' ? (
                <span dir="ltr" className="font-latin text-2xl font-extrabold text-sky-400 tabular-nums">
                  {formatIQD(product.price)}
                </span>
              ) : (
                <span className="text-base sm:text-lg font-extrabold text-sky-400">
                  تواصل عبر إنستغرام لمعرفة السعر
                </span>
              )}
              {product.oldPrice && (
                <span dir="ltr" className="font-latin text-sm text-slate-400 line-through tabular-nums">
                  {formatIQD(product.oldPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{product.description}</p>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-300 mb-2">الخيار المتاح:</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap ${
                          active
                            ? 'bg-sky-500/20 border-sky-400 text-white'
                            : 'bg-[#0d0f15] border-white/15 text-slate-300 hover:border-sky-400/40'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Trust points */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 rounded-xl bg-[#0d0f15] border border-white/10 p-2.5 text-slate-200">
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="truncate">{product.warranty}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#0d0f15] border border-white/10 p-2.5 text-slate-200">
                <Truck className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="truncate">توصيل لكل العراق</span>
              </div>
            </div>

            {/* Specs */}
            <div className="rounded-2xl bg-[#06070a] border border-white/10 p-3 space-y-2">
              <p className="text-xs font-bold text-slate-200">المواصفات الرئيسية</p>
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between text-xs gap-3">
                  <span className="text-slate-400">{spec.label}</span>
                  <span className="text-slate-100 font-medium text-left">{spec.value}</span>
                </div>
              ))}
            </div>

            {/* Quantity & Add CTA */}
            {typeof product.price === 'number' ? (
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center rounded-xl bg-[#0d0f15] border border-white/15 h-12 px-1.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="تقليل الكمية"
                    className="w-9 h-9 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-bold text-white tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        typeof product.stockCount === 'number'
                          ? Math.min(product.stockCount, q + 1)
                          : q + 1
                      )
                    }
                    aria-label="زيادة الكمية"
                    className="w-9 h-9 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className={`flex-1 h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                    justAdded
                      ? 'bg-emerald-600 text-white shadow-[0_6px_20px_rgba(16,185,129,0.4)]'
                      : 'bg-[#0077ff] hover:bg-[#008cff] text-white shadow-[0_6px_22px_rgba(0,119,255,0.45)]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>تمت الإضافة للسلة</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      <span>إضافة إلى السلة</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <a
                href={INSTAGRAM_ORDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#0066ff] to-[#0095ff] hover:brightness-110 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(0,119,255,0.45)] transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                <span>استفسر واطلب عبر إنستغرام</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
