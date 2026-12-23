import React, { useState } from 'react';
import {
  Bell,
  Bot,
  CheckCheck,
  Gamepad2,
  Gift,
  Headphones,
  Home,
  Image as ImageIcon,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { CategoryId, NotificationItem, Product, TabId } from '../types';
import {
  CATEGORIES,
  IRAQ_GOVERNORATES,
  PRODUCTS,
  STORE_ADDRESS,
  formatIQD,
} from '../data/storeData';
import { ProductMedia } from './ProductMedia';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

/* 1. Search Modal */
interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, e: React.MouseEvent) => void;
  onOpenAiSearch?: (initialQuery: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
  onOpenAiSearch,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const results = trimmed
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          (p.englishName && p.englishName.toLowerCase().includes(trimmed)) ||
          p.description.toLowerCase().includes(trimmed)
      )
    : PRODUCTS.slice(0, 5);

  const quickTerms = ['PARWIN', 'YOUHA', 'TECKWAVE', 'XP-Pen', 'TOWER', 'S80'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 pt-12 sm:pt-16"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="البحث في المتجر"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-3xl bg-[#090a0e] border border-sky-400/30 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-sky-400/15">
          <Search className="w-5 h-5 text-sky-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن منتج (PARWIN, YOUHA, شاحن, مساج...)"
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-slate-400 hover:text-white px-2 py-1"
            >
              مسح
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-sky-400/10">
          {onOpenAiSearch && (
            <button
              type="button"
              onClick={() => {
                const q = query.trim();
                onClose();
                onOpenAiSearch(q);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0077ff] hover:bg-[#008cff] text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Bot className="w-3.5 h-3.5" />
              <span dir="ltr" className="font-latin">Walli store Ai</span>
            </button>
          )}
          <span className="text-[11px] text-slate-400 shrink-0">بحث شائع:</span>
          {quickTerms.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 rounded-lg bg-[#0d0f15] hover:bg-sky-500/20 border border-white/15 text-xs text-sky-200 whitespace-nowrap shrink-0 transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-sky-400/10">
          {results.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              لم يتم العثور على منتجات مطابقة لـ "{query}"
            </div>
          ) : (
            results.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  onSelectProduct(product);
                  onClose();
                }}
                className="w-full flex items-center gap-3 p-3.5 hover:bg-sky-500/10 transition-colors text-right"
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#06070a] border border-sky-400/20 shrink-0">
                  <ProductMedia product={product} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{product.name}</p>
                  <p className="text-xs text-slate-400 truncate">{product.description}</p>
                </div>
                <span
                  dir={typeof product.price === 'number' ? 'ltr' : 'rtl'}
                  className="font-latin text-sm font-bold text-sky-400 tabular-nums shrink-0"
                >
                  {formatIQD(product.price)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* 2. Notifications Drawer/Modal */
interface NotificationsModalProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onMarkOneRead,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-6 pt-14"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="الإشعارات"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#090a0e] border border-sky-400/30 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-sky-400/15">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-sky-400" />
            <h3 className="text-base font-bold text-white">الإشعارات</h3>
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 px-2 py-1 rounded-lg hover:bg-sky-500/10"
              >
                <CheckCheck className="w-4 h-4" />
                <span>تحديد الكل كمقروء</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto divide-y divide-sky-400/10">
          {notifications.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400">
                <Bell className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-white">لا توجد إشعارات حالياً</p>
              <p className="text-xs text-slate-400">
                ستظهر هنا تحديثات طلباتك وأحدث العروض عند توفرها.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onMarkOneRead(n.id)}
                className={`w-full text-right p-4 transition-colors hover:bg-sky-500/10 ${
                  n.read ? 'opacity-65' : 'bg-sky-500/[0.06]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-white">{n.title}</p>
                  {!n.read && (
                    <span className="text-[10px] font-semibold text-sky-400 shrink-0">جديد</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">{n.message}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">{n.time}</p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* 3. Hamburger Side Drawer */
interface SideMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory: (cat: CategoryId) => void;
  onSelectTab: (tab: TabId) => void;
  onOpenDelivery: () => void;
}

export const SideMenuDrawer: React.FC<SideMenuDrawerProps> = ({
  isOpen,
  onClose,
  onSelectCategory,
  onSelectTab,
  onOpenDelivery,
}) => {
  if (!isOpen) return null;

  const iconMap: Record<string, React.ReactNode> = {
    special_offers: <Gift className="w-4 h-4 text-sky-400" />,
    phones_accessories: <Smartphone className="w-4 h-4 text-sky-400" />,
    home_kitchen: <Home className="w-4 h-4 text-sky-400" />,
    gaming: <Gamepad2 className="w-4 h-4 text-sky-400" />,
    electronics: <Headphones className="w-4 h-4 text-sky-400" />,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="القائمة الجانبية"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-80 max-w-[85vw] h-full bg-[#06070a] border-r border-sky-400/20 flex flex-col justify-between p-5 overflow-y-auto shadow-2xl"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-sky-400/15">
            <BrandLogo size="sm" onClick={() => { onSelectTab('home'); onClose(); }} />
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق القائمة"
              className="w-9 h-9 rounded-xl bg-slate-800/80 text-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-400 mb-2.5">أقسام المتجر</p>
            <div className="space-y-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#0d0f15] hover:bg-sky-500/15 border border-sky-400/15 text-sm font-semibold text-white transition-colors"
                >
                  {iconMap[cat.id]}
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-sky-400/15">
            <button
              type="button"
              onClick={() => {
                onSelectTab('wallpapers');
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#0d0f15] hover:bg-sky-500/15 border border-sky-400/20 text-sm font-semibold text-white transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-sky-400" />
              <span>تصنيفات الخلفيات</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenDelivery();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/60 text-sm text-slate-200"
            >
              <Truck className="w-4 h-4 text-sky-400" />
              <span>أسعار ومواعيد التوصيل في العراق</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectTab('account');
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/60 text-sm text-slate-200"
            >
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span>الضمان وسياسة الاستبدال</span>
            </button>
            <div className="pt-2">
              <PWAInstallButton variant="block" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0d0f15] border border-sky-400/20 p-3.5 text-xs space-y-1.5">
          <div className="flex items-center gap-2 text-sky-300 font-bold">
            <Phone className="w-4 h-4" />
            <span>خدمة زبائن Wall-i Store</span>
          </div>
          <p className="text-slate-300 leading-relaxed flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
            <span>{STORE_ADDRESS} · توصيل لكل المحافظات</span>
          </p>
          <p dir="ltr" className="font-latin text-sky-400 font-semibold text-right">
            0770 000 8492
          </p>
        </div>
      </div>
    </div>
  );
};

/* 4. Iraq Delivery Rates Modal */
interface DeliveryInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeliveryInfoModal: React.FC<DeliveryInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="توصيل سريع لكل العراق"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#090a0e] border border-sky-400/30 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-sky-400/15">
          <div className="flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-sky-400" />
            <h3 className="text-base font-bold text-white">توصيل سريع لكل محافظات العراق</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 bg-sky-500/10 border-b border-sky-400/15 text-xs text-sky-200 space-y-1.5">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-sky-400 shrink-0" />
            <span>سعر التوصيل موحد لجميع محافظات العراق: 5,000 IQD فقط!</span>
          </div>
          <div className="flex items-start gap-2 text-slate-300">
            <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span>عنوان المحل: {STORE_ADDRESS}</span>
          </div>
        </div>

        <div className="overflow-y-auto p-4 divide-y divide-sky-400/10">
          {IRAQ_GOVERNORATES.map((gov) => (
            <div key={gov.id} className="flex items-center justify-between py-2.5 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="font-semibold text-white">{gov.name}</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-slate-400">{gov.eta}</span>
                <span dir="ltr" className="font-latin font-bold text-sky-400 tabular-nums">
                  {formatIQD(gov.fee)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
