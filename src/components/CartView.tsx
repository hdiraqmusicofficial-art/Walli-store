import React, { useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, ExternalLink, MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react';
import { CartItem, OrderRecord } from '../types';
import { INSTAGRAM_ORDER_URL, IRAQ_GOVERNORATES, formatIQD } from '../data/storeData';
import { ProductMedia } from './ProductMedia';

interface CartViewProps {
  items: CartItem[];
  onUpdateQty: (productId: string, variant: string | undefined, delta: number) => void;
  onRemoveItem: (productId: string, variant: string | undefined) => void;
  onPlaceOrder: (order: Omit<OrderRecord, 'id' | 'date' | 'status'>) => OrderRecord;
  onBrowseStore: () => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onBrowseStore,
}) => {
  const [governorateId, setGovernorateId] = useState('baghdad');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const instagramRedirectRef = useRef<HTMLAnchorElement | null>(null);

  const selectedGov =
    IRAQ_GOVERNORATES.find((g) => g.id === governorateId) || IRAQ_GOVERNORATES[0];

  const subtotal = items.reduce((sum, item) => sum + (item.product.price ?? 0) * item.quantity, 0);
  const discountAmount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const deliveryFee = items.length === 0 ? 0 : selectedGov.fee;
  const total = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'WALLI10' || code === 'IRAQ10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('الكود غير صالح — جرب WALLI10 لخصم 10%');
    }
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('يرجى إدخال الاسم الكامل ورقم الهاتف وعنوان التوصيل.');
      return;
    }
    setFormError('');
    const created = onPlaceOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      governorate: selectedGov.name,
      address: address.trim(),
      items: items.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price ?? 0,
        variant: i.selectedVariant,
      })),
      subtotal,
      deliveryFee,
      discountAmount,
      total,
    });
    setConfirmedOrder(created);
    instagramRedirectRef.current?.click();
  };

  if (confirmedOrder) {
    const orderSummaryText = [
      `طلب جديد من Wall-i Store (#${confirmedOrder.id})`,
      ...confirmedOrder.items.map(
        (i) => `- ${i.name}${i.variant ? ` (${i.variant})` : ''} × ${i.quantity} = ${formatIQD(i.price * i.quantity)}`
      ),
      `الإجمالي: ${formatIQD(confirmedOrder.total)}`,
      `الاسم: ${confirmedOrder.customerName}`,
      `الهاتف: ${confirmedOrder.phone}`,
      `العنوان: ${confirmedOrder.governorate} - ${confirmedOrder.address}`,
    ].join('\n');

    const handleCopyOrder = async () => {
      try {
        await navigator.clipboard.writeText(orderSummaryText);
        setCopiedSummary(true);
        setTimeout(() => setCopiedSummary(false), 2000);
      } catch {
        // ignore clipboard failure
      }
    };

    return (
      <div className="max-w-lg mx-auto rounded-3xl bg-[#090a0e] border border-emerald-400/35 p-6 sm:p-8 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          تم تسجيل طلبك بنجاح
        </h2>
        <p className="text-sm text-slate-300">
          رقم الطلب:{' '}
          <span dir="ltr" className="font-latin font-bold text-sky-400">
            #{confirmedOrder.id}
          </span>{' '}
          — اضغط أدناه للانتقال إلى صفحة مراسلة المتجر على إنستغرام لإتمام الشراء.
        </p>

        <div className="rounded-2xl bg-[#06070a] border border-sky-400/15 p-4 text-right text-xs sm:text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-400">المستلم</span>
            <span className="text-white font-semibold">{confirmedOrder.customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">المحافظة والعنوان</span>
            <span className="text-white">{confirmedOrder.governorate} · {confirmedOrder.address}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">طريقة الدفع</span>
            <span className="text-emerald-400 font-semibold">الدفع عند الاستلام</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-sky-400/10">
            <span className="text-slate-300 font-bold">المبلغ الإجمالي</span>
            <span dir="ltr" className="font-latin font-extrabold text-sky-400 tabular-nums">
              {formatIQD(confirmedOrder.total)}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <a
            href={INSTAGRAM_ORDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#0066ff] to-[#0095ff] hover:brightness-110 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_6px_22px_rgba(0,119,255,0.45)] transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            <span>إتمام الشراء عبر مراسلة إنستغرام</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopyOrder}
              className="h-11 rounded-xl bg-[#0d1933] hover:bg-sky-500/15 border border-sky-400/25 text-sky-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">تم نسخ التفاصيل</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ تفاصيل الطلب</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                onBrowseStore();
              }}
              className="h-11 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
            >
              متابعة التسوق
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto rounded-3xl bg-[#090a0e] border border-sky-400/20 p-8 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold text-white">سلة التسوق فارغة</h2>
        <p className="text-sm text-slate-400">
          أضف منتجاتك المفضلة واستفد من التوصيل السريع لكل محافظات العراق بسعر 5,000 IQD.
        </p>
        <button
          type="button"
          onClick={onBrowseStore}
          className="px-6 py-3 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white font-bold text-sm transition-colors"
        >
          تصفح المنتجات
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Cart Items List */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">سلة التسوق</h1>
          <span className="text-xs sm:text-sm text-sky-400 font-semibold tabular-nums">
            {items.reduce((acc, i) => acc + i.quantity, 0)} منتجات
          </span>
        </div>

        {/* Uniform Delivery Info */}
        <div className="rounded-2xl bg-[#090a0e] border border-sky-400/20 p-3.5 text-xs flex items-center gap-2.5">
          <Truck className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="text-slate-300">
            توصيل سريع إلى {selectedGov.name} وكل محافظات العراق بسعر موحد{' '}
            <strong dir="ltr" className="font-latin text-sky-400 tabular-nums">
              {formatIQD(selectedGov.fee)}
            </strong>
          </span>
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={`${item.product.id}-${item.selectedVariant || 'default'}`}
              className="flex items-center gap-3 sm:gap-4 rounded-2xl bg-[#090a0e] border border-sky-400/20 p-3"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#06070a] border border-sky-400/15 shrink-0">
                <ProductMedia product={item.product} />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {item.product.name}
                </h3>
                {item.selectedVariant && (
                  <p className="text-xs text-slate-400 mt-0.5">{item.selectedVariant}</p>
                )}
                <p dir="ltr" className="font-latin text-sm font-bold text-sky-400 mt-1 tabular-nums text-right">
                  {formatIQD((item.product.price ?? 0) * item.quantity)}
                </p>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.product.id, item.selectedVariant)}
                  aria-label={`حذف ${item.product.name}`}
                  className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center rounded-xl bg-[#06070a] border border-sky-400/20 h-9 px-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.product.id, item.selectedVariant, -1)}
                    aria-label="تقليل الكمية"
                    className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center justify-center"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-xs font-bold text-white tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.product.id, item.selectedVariant, 1)}
                    aria-label="زيادة الكمية"
                    className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary & Cash on Delivery Checkout Form */}
      <div className="lg:col-span-5 rounded-3xl bg-[#090a0e] border border-sky-400/25 p-5 space-y-5">
        <h2 className="text-lg font-extrabold text-white">إتمام الطلب (الدفع عند الاستلام)</h2>

        {/* Promo Code */}
        <form onSubmit={handleApplyPromo} className="space-y-1.5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-sky-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="كود الخصم (جرب WALLI10)"
                className="w-full h-10 pr-9 pl-3 rounded-xl bg-[#06070a] border border-sky-400/20 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            <button
              type="submit"
              className="px-4 h-10 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-xs font-bold text-sky-300 transition-colors"
            >
              تطبيق
            </button>
          </div>
          {promoError && <p className="text-xs text-amber-400">{promoError}</p>}
          {promoApplied && <p className="text-xs text-emerald-400">تم تطبيق خصم 10% بنجاح!</p>}
        </form>

        {/* Totals */}
        <div className="rounded-2xl bg-[#06070a] border border-sky-400/15 p-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-300">
            <span>المجموع الفرعي</span>
            <span dir="ltr" className="font-latin tabular-nums">{formatIQD(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>الخصم (10%)</span>
              <span dir="ltr" className="font-latin tabular-nums">-{formatIQD(discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-300">
            <span>التوصيل ({selectedGov.name})</span>
            <span dir="ltr" className="font-latin tabular-nums text-sky-300">
              {deliveryFee === 0 ? 'مجاني' : formatIQD(deliveryFee)}
            </span>
          </div>
          <div className="flex justify-between pt-2.5 border-t border-sky-400/15 text-base font-extrabold text-white">
            <span>الإجمالي النهائي</span>
            <span dir="ltr" className="font-latin text-sky-400 tabular-nums">
              {formatIQD(total)}
            </span>
          </div>
        </div>

        {/* COD Customer Verification Form */}
        <form onSubmit={handleCheckout} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">الاسم الكامل</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="مثال: أحمد كريم"
              className="w-full h-11 px-3.5 rounded-xl bg-[#06070a] border border-sky-400/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">رقم الهاتف</label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0770 123 4567"
                className="w-full h-11 px-3.5 rounded-xl bg-[#06070a] border border-sky-400/20 text-sm text-white text-right placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">المحافظة</label>
              <select
                value={governorateId}
                onChange={(e) => setGovernorateId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#06070a] border border-sky-400/20 text-sm text-white focus:outline-none focus:border-sky-400"
              >
                {IRAQ_GOVERNORATES.map((g) => (
                  <option key={g.id} value={g.id} className="bg-[#090a0e]">
                    {g.name} ({g.eta})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">العنوان التفصيلي وأقرب نقطة دالة</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="مثال: الكرادة داخل، قرب تقاطع المسبح"
              className="w-full h-11 px-3.5 rounded-xl bg-[#06070a] border border-sky-400/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          {formError && <p className="text-xs text-rose-400 font-medium">{formError}</p>}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#0066ff] to-[#0095ff] hover:brightness-110 text-white font-extrabold text-sm shadow-[0_6px_22px_rgba(0,119,255,0.45)] active:scale-[0.99] transition-all"
          >
            تأكيد وإتمام الطلب · {formatIQD(total)}
          </button>

          <a
            ref={instagramRedirectRef}
            href={INSTAGRAM_ORDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 rounded-xl bg-[#06070a] hover:bg-sky-500/15 border border-sky-400/30 text-sky-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>إتمام الشراء مباشرة عبر مراسلة إنستغرام</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </form>
      </div>
    </div>
  );
};
