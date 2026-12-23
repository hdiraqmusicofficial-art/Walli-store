import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Bot,
  Eye,
  MessageCircle,
  RotateCcw,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { Product } from '../types';
import {
  CATEGORIES,
  INSTAGRAM_ORDER_URL,
  PRODUCTS,
  formatIQD,
} from '../data/storeData';
import { ProductMedia } from './ProductMedia';

interface WalliAiModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
}

interface AiMatchItem {
  id: string;
  reason: string;
  product: Product;
}

interface AiSearchEntry {
  id: string;
  query: string;
  reply?: string;
  matches: AiMatchItem[];
  error?: string;
}

const SUGGESTED_QUERIES = [
  'أريد جهاز لتصفيف الشعر بالهواء',
  'شاحن سريع أو قاعدة شحن لاسلكي',
  'لعبة إلكترونية ذكية للأطفال',
  'جهاز لسقي الحديقة تلقائياً',
  'أداة مساج أو عناية بالبشرة',
  'محول شبكة أو عرض شاشة على التلفاز',
];

function getCategoryLabel(category: Product['category']): string {
  return CATEGORIES.find((c) => c.id === category)?.label || 'منتج';
}

const LOCAL_SYNONYMS: string[][] = [
  ['شعر', 'تسريح', 'تصفيف', 'سشوار', 'مجفف', 'ستريتر', 'مكواة شعر', 'hair', 'dryer', 'styler'],
  ['شاحن', 'شحن', 'بطارية', 'باور', 'بور', 'وايرلس', 'لاسلكي', 'سريع', 'charger', 'power', 'bank', 'wireless'],
  ['لعبة', 'العاب', 'طفل', 'اطفال', 'ذكية', 'روبوت', 'قيمنق', 'تحكم', 'game', 'toy', 'kids', 'controller'],
  ['سقي', 'حديقة', 'ري', 'زرع', 'مي', 'ماء', 'مضخة', 'garden', 'water', 'timer', 'irrigation'],
  ['مساج', 'تدليك', 'بشرة', 'وجه', 'تنظيف', 'عناية', 'massage', 'skin', 'face', 'care'],
  ['كيبورد', 'لوحة', 'ماوس', 'فارة', 'لاسلكي', 'keyboard', 'mouse'],
  ['شاشة', 'تلفاز', 'تلفزيون', 'بروجكتر', 'عرض', 'محول', 'كيبل', 'hdmi', 'cast', 'tv', 'display', 'projector', 'adapter'],
  ['سماعة', 'سماعات', 'صوت', 'بلوتوث', 'ايربودز', 'مكبر', 'speaker', 'headset', 'earbuds', 'audio'],
  ['مطبخ', 'قهوة', 'خلاط', 'عصارة', 'قلاية', 'فرن', 'ماء', 'ثلاجة', 'coffee', 'kitchen', 'blender', 'fryer'],
  ['ضوء', 'انارة', 'لمبة', 'كشاف', 'مصباح', 'led', 'light', 'lamp'],
  ['كاميرا', 'مراقبة', 'تصوير', 'فيديو', 'camera', 'cctv'],
  ['ساعة', 'ذكية', 'سمارت', 'watch', 'smartwatch'],
  ['تنظيف', 'مكنسة', 'غبار', 'سيارة', 'vacuum', 'cleaner', 'car'],
];

function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function runLocalCatalogSearch(rawQuery: string): { reply: string; matches: AiMatchItem[] } {
  const normQuery = normalizeArabic(rawQuery);
  const tokens = normQuery.split(' ').filter((t) => t.length >= 2);
  const expanded = new Set<string>(tokens);

  for (const group of LOCAL_SYNONYMS) {
    const normGroup = group.map(normalizeArabic);
    if (normGroup.some((word) => normQuery.includes(word) || tokens.includes(word))) {
      for (const word of normGroup) expanded.add(word);
    }
  }

  const scored: { product: Product; score: number; matchedWord: string }[] = [];

  for (const product of PRODUCTS) {
    const nameNorm = normalizeArabic(product.name);
    const enNorm = normalizeArabic(product.englishName || '');
    const catNorm = normalizeArabic(getCategoryLabel(product.category));
    const descNorm = normalizeArabic(product.description);
    const specsNorm = normalizeArabic(product.specs.map((s) => `${s.label} ${s.value}`).join(' '));

    let score = 0;
    let matchedWord = '';

    if (normQuery && nameNorm.includes(normQuery)) {
      score += 18;
      matchedWord = rawQuery.trim();
    }

    for (const term of expanded) {
      const isDirect = tokens.includes(term);
      const weight = isDirect ? 1 : 0.6;
      if (nameNorm.includes(term)) {
        score += 6 * weight;
        if (!matchedWord || isDirect) matchedWord = term;
      } else if (enNorm.includes(term)) {
        score += 5 * weight;
        if (!matchedWord || isDirect) matchedWord = term;
      } else if (catNorm.includes(term)) {
        score += 3 * weight;
        if (!matchedWord) matchedWord = term;
      } else if (descNorm.includes(term) || specsNorm.includes(term)) {
        score += 2.5 * weight;
        if (!matchedWord) matchedWord = term;
      }
    }

    if (score >= 2.5) {
      scored.push({ product, score, matchedWord });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 8);

  if (top.length === 0) {
    return {
      reply:
        'وضع البحث المحلي داخل الكتالوج (بدون خادم): لم أجد منتجاً مطابقاً لهذا الوصف داخل متجر Wall-i Store حالياً. جرّب كلمة أخرى أو راسلنا عبر إنستغرام.',
      matches: [],
    };
  }

  return {
    reply: `وضع البحث المحلي داخل الكتالوج (بدون خادم): تم العثور على ${top.length} منتج مشابه داخل متجر Wall-i Store.`,
    matches: top.map(({ product, matchedWord }) => ({
      id: product.id,
      reason: matchedWord
        ? `يطابق طلبك ضمن "${matchedWord}" ومتوفر داخل الكتالوج.`
        : 'منتج مشابه ومتوفر في المتجر.',
      product,
    })),
  };
}

export const WalliAiModal: React.FC<WalliAiModalProps> = ({
  isOpen,
  initialQuery = '',
  onClose,
  onSelectProduct,
  onAddToCart,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<AiSearchEntry[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastAutoQueryRef = useRef<string>('');

  const executeSearch = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || isLoading) return;

    const entryId = `ai-${Date.now()}`;
    setInput('');
    setIsLoading(true);
    setHistory((prev) => [...prev, { id: entryId, query, matches: [] }]);

    if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
      const localResult = runLocalCatalogSearch(query);
      setHistory((prev) =>
        prev.map((item) =>
          item.id === entryId
            ? { ...item, reply: localResult.reply, matches: localResult.matches }
            : item
        )
      );
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/walli-ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          typeof data?.error === 'string' && data.error.trim()
            ? data.error.trim()
            : 'تعذر إتمام البحث الذكي حالياً، يرجى المحاولة مرة أخرى.';
        setHistory((prev) =>
          prev.map((item) =>
            item.id === entryId ? { ...item, error: message } : item
          )
        );
        return;
      }

      const rawMatches = Array.isArray(data?.matches) ? data.matches : [];
      const resolvedMatches: AiMatchItem[] = [];

      for (const m of rawMatches) {
        const product = PRODUCTS.find((p) => p.id === m?.id);
        if (product) {
          resolvedMatches.push({
            id: product.id,
            reason:
              typeof m?.reason === 'string' && m.reason.trim()
                ? m.reason.trim()
                : 'منتج مناسب لطلبك ومتوفر في المتجر.',
            product,
          });
        }
      }

      const reply =
        typeof data?.reply === 'string' && data.reply.trim()
          ? data.reply.trim()
          : resolvedMatches.length > 0
            ? 'هذه أقرب المنتجات المتوفرة داخل متجر Wall-i Store لطلبك.'
            : 'لم أجد منتجاً مطابقاً لهذا الوصف داخل متجر Wall-i Store حالياً.';

      setHistory((prev) =>
        prev.map((item) =>
          item.id === entryId ? { ...item, reply, matches: resolvedMatches } : item
        )
      );
    } catch {
      setHistory((prev) =>
        prev.map((item) =>
          item.id === entryId
            ? {
                ...item,
                error: 'تعذر الاتصال بالخادم حالياً، يرجى التحقق من الاتصال والمحاولة مجدداً.',
              }
            : item
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);

    const cleanInitial = initialQuery.trim();
    if (cleanInitial && cleanInitial !== lastAutoQueryRef.current) {
      lastAutoQueryRef.current = cleanInitial;
      setInput(cleanInitial);
      void executeSearch(cleanInitial);
    }

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialQuery]);

  useEffect(() => {
    if (!isOpen) {
      lastAutoQueryRef.current = '';
      return;
    }
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isLoading, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeSearch(input);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Walli store Ai"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl h-[90vh] sm:h-[84vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#07090e] border border-sky-400/30 shadow-[0_28px_80px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#090c14]/95 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0066ff] to-[#00aaff] flex items-center justify-center text-white shadow-[0_4px_16px_rgba(0,136,255,0.45)] shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 dir="ltr" className="font-latin text-base sm:text-lg font-extrabold text-white text-right truncate">
                Walli store Ai
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                مساعد البحث الذكي داخل منتجات متجرنا فقط
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                aria-label="محادثة جديدة"
                className="inline-flex items-center gap-1 h-9 px-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">بحث جديد</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق المساعد"
              className="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages & Matching Product Results */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5">
          {history.length === 0 ? (
            <div className="h-full flex flex-col justify-center py-6 space-y-6">
              <div className="text-center space-y-2 max-w-md mx-auto">
                <p className="text-lg sm:text-xl font-extrabold text-white [text-wrap:balance]">
                  اكتب أي منتج أو احتياج ببالك
                </p>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  يبحث <span dir="ltr" className="font-latin font-semibold text-sky-400">Walli store Ai</span>{' '}
                  بين {PRODUCTS.length} منتجاً متوفراً داخل متجرنا فقط، ويقترح عليك أقرب المنتجات المناسبة لطلبك.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-400 text-center">
                  جرّب البحث عن أحد هذه الأمثلة
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SUGGESTED_QUERIES.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void executeSearch(prompt)}
                      className="text-right px-3.5 py-2.5 rounded-xl bg-[#0c1018] hover:bg-sky-500/12 border border-white/10 hover:border-sky-400/40 text-xs sm:text-sm text-slate-200 hover:text-white transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            history.map((entry, entryIdx) => {
              const isCurrentLoading = isLoading && entryIdx === history.length - 1 && !entry.reply && !entry.error;

              return (
                <div key={entry.id} className="space-y-3">
                  {/* User Query Bubble */}
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0077ff]/20 border border-sky-400/35 px-4 py-2.5 text-sm font-semibold text-white">
                      {entry.query}
                    </div>
                  </div>

                  {/* Loading State */}
                  {isCurrentLoading && (
                    <div className="space-y-3 pr-1">
                      <p className="text-xs text-sky-300 font-medium">
                        جاري البحث داخل منتجات متجر Wall-i Store...
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[0, 1].map((n) => (
                          <div
                            key={n}
                            className="h-24 rounded-2xl bg-white/[0.04] border border-white/8 animate-pulse"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Error State */}
                  {entry.error && (
                    <div className="rounded-2xl bg-rose-500/10 border border-rose-400/30 p-3.5 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-xs sm:text-sm text-rose-200">
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>{entry.error}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void executeSearch(entry.query)}
                        className="shrink-0 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-xs font-bold text-rose-100 whitespace-nowrap"
                      >
                        إعادة المحاولة
                      </button>
                    </div>
                  )}

                  {/* AI Reply & Real Store Matches */}
                  {entry.reply && (
                    <div className="space-y-3">
                      <div className="rounded-2xl bg-[#0b0f17] border border-white/10 px-4 py-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {entry.reply}
                      </div>

                      {entry.matches.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {entry.matches.map(({ product, reason }) => {
                            const hasPrice = typeof product.price === 'number';
                            return (
                              <div
                                key={`${entry.id}-${product.id}`}
                                onClick={() => {
                                  onSelectProduct(product);
                                  onClose();
                                }}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onSelectProduct(product);
                                    onClose();
                                  }
                                }}
                                className="group flex flex-col justify-between gap-2.5 rounded-2xl bg-[#0a0d14] hover:bg-[#0f1420] border border-white/12 hover:border-sky-400/50 p-3 cursor-pointer transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                              >
                                <div className="flex items-start gap-3">
                                  <div className="w-18 h-18 rounded-xl overflow-hidden bg-[#06070a] shrink-0">
                                    <ProductMedia product={product} />
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                      <span className="truncate">{getCategoryLabel(product.category)}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-0.5 tabular-nums text-slate-300 shrink-0">
                                        {product.rating.toFixed(1)}
                                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                                      </span>
                                    </div>
                                    <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug">
                                      {product.name}
                                    </h3>
                                    <p
                                      dir={hasPrice ? 'ltr' : 'rtl'}
                                      className="font-latin text-xs sm:text-sm font-extrabold text-sky-400 tabular-nums text-right"
                                    >
                                      {formatIQD(product.price)}
                                    </p>
                                  </div>
                                </div>

                                <p className="text-[11px] sm:text-xs text-slate-300/95 leading-relaxed border-t border-white/[0.07] pt-2">
                                  {reason}
                                </p>

                                <div className="flex items-center gap-2 pt-0.5">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectProduct(product);
                                      onClose();
                                    }}
                                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white transition-colors whitespace-nowrap"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>عرض</span>
                                  </button>

                                  {hasPrice ? (
                                    <button
                                      type="button"
                                      onClick={(e) => onAddToCart(product, e)}
                                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-[#0077ff] hover:bg-[#008cff] text-xs font-bold text-white transition-colors whitespace-nowrap"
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
                                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg bg-[#0d2247] hover:bg-sky-500/25 border border-sky-400/35 text-xs font-bold text-sky-300 transition-colors whitespace-nowrap"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                      <span>استفسر</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="pt-1">
                          <a
                            href={INSTAGRAM_ORDER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0d2247] hover:bg-sky-500/20 border border-sky-400/35 text-xs font-bold text-sky-300 transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>راسلنا على إنستغرام للاستفسار عن التوفر</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="px-3 sm:px-5 py-3 border-t border-white/10 bg-[#090c14]/95 shrink-0"
        >
          <div className="flex items-center gap-2 rounded-2xl bg-[#050608] border border-white/15 focus-within:border-sky-400/60 px-3 py-1.5 transition-colors">
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={300}
              disabled={isLoading}
              onChange={(e) => setInput(e.target.value)}
              placeholder="مثال: أريد جهاز تصفيف شعر أو شاحن سريع..."
              className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none py-1.5"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="إرسال طلب البحث"
              className="w-10 h-10 rounded-xl bg-[#0077ff] hover:bg-[#008cff] disabled:bg-slate-800 disabled:text-slate-500 text-white flex items-center justify-center shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
