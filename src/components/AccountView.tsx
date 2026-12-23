import React, { useState } from 'react';
import { Check, ExternalLink, MapPin, MessageCircle, Package, Phone, ShieldCheck, User } from 'lucide-react';
import { OrderRecord } from '../types';
import { INSTAGRAM_ORDER_URL, STORE_ADDRESS, formatIQD } from '../data/storeData';
import { PWAInstallButton } from './PWAInstallButton';

interface AccountViewProps {
  orders: OrderRecord[];
  onOpenDeliveryInfo: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({ orders, onOpenDeliveryInfo }) => {
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Profile & Saved Address */}
      <div className="lg:col-span-5 rounded-3xl bg-[#090a0e] border border-sky-400/25 p-5 space-y-5">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center text-sky-400 shrink-0">
            <User className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">{profileName.trim() || 'حسابك الشخصي'}</h1>
            <p className="text-xs text-slate-400">عضو في متجر Wall-i Store</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">الاسم</label>
            <input
              type="text"
              value={profileName}
              placeholder="أدخل اسمك الكامل"
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#06070a] border border-sky-400/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">رقم الهاتف</label>
            <input
              type="tel"
              dir="ltr"
              value={profilePhone}
              placeholder="07XX XXX XXXX"
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#06070a] border border-sky-400/20 text-sm text-white text-right placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">العنوان الافتراضي</label>
            <input
              type="text"
              value={profileCity}
              placeholder="المحافظة - المنطقة"
              onChange={(e) => setProfileCity(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#06070a] border border-sky-400/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {savedBanner ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم حفظ البيانات</span>
              </>
            ) : (
              <span>حفظ التعديلات</span>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-sky-400/15 space-y-2 text-xs">
          <PWAInstallButton variant="block" />
          <button
            type="button"
            onClick={onOpenDeliveryInfo}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#06070a] hover:bg-sky-500/10 border border-sky-400/15 text-slate-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400" />
              <span>أسعار التوصيل لجميع محافظات العراق</span>
            </span>
            <span className="text-sky-400">عرض</span>
          </button>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#06070a] border border-sky-400/15 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
            <span>جميع الأجهزة مكفولة بضمان استبدال وصيانة رسمي</span>
          </div>
          <div className="flex items-start gap-2 p-3 rounded-xl bg-[#06070a] border border-sky-400/15 text-slate-300">
            <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">عنوان المحل: <span className="text-white font-semibold">{STORE_ADDRESS}</span></span>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#06070a] border border-sky-400/15 text-slate-300">
            <Phone className="w-4 h-4 text-sky-400 shrink-0" />
            <span>الدعم المباشر: <span dir="ltr" className="font-latin text-sky-400">0770 000 8492</span></span>
          </div>
        </div>
      </div>

      {/* Order History */}
      <div className="lg:col-span-7 space-y-4">
        <h2 className="text-xl font-extrabold text-white">طلباتي ({orders.length})</h2>
        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[#090a0e] border border-sky-400/20 p-8 text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/10 border border-sky-400/25 flex items-center justify-center text-sky-400">
              <Package className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-white">لا توجد طلبات حتى الآن</h3>
            <p className="text-xs sm:text-sm text-slate-400">
              ستظهر جميع طلباتك وحالتها هنا بمجرد إتمام أول طلب لك من المتجر.
            </p>
          </div>
        ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-[#090a0e] border border-sky-400/20 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-sky-400/10">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-sky-400" />
                  <span dir="ltr" className="font-latin font-bold text-white text-sm">
                    #{order.id}
                  </span>
                  <span className="text-xs text-slate-400">· {order.date}</span>
                </div>
                <span className="text-xs font-bold text-sky-300 bg-sky-500/15 border border-sky-400/30 px-2.5 py-1 rounded-lg">
                  {order.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-200">
                    <span>
                      {item.name} {item.variant ? `(${item.variant})` : ''} × {item.quantity}
                    </span>
                    <span dir="ltr" className="font-latin text-slate-300 tabular-nums">
                      {formatIQD(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-sky-400/10 text-xs">
                <span className="text-slate-400">
                  {order.governorate} · {order.address}
                </span>
                <span dir="ltr" className="font-latin text-sm font-extrabold text-sky-400 tabular-nums">
                  {formatIQD(order.total)}
                </span>
              </div>

              <a
                href={INSTAGRAM_ORDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-9 rounded-xl bg-[#06070a] hover:bg-sky-500/15 border border-sky-400/25 text-sky-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>إتمام أو متابعة الطلب عبر إنستغرام</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
};
