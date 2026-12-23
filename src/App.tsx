import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bot,
  Flame,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Search,
  ShoppingCart,
  Sparkles,
  User,
} from 'lucide-react';
import {
  BannerSlide,
  CartItem,
  CategoryId,
  NotificationItem,
  OrderRecord,
  Product,
  TabId,
  WallpaperCategoryId,
} from './types';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  PRODUCTS,
} from './data/storeData';
import { BrandLogo } from './components/BrandLogo';
import { HeroBanner } from './components/HeroBanner';
import { CategoryQuickStrip } from './components/CategoryQuickStrip';
import { Showcase3DCarousel } from './components/Showcase3DCarousel';
import { ProductCard } from './components/ProductCard';
import { IraqDeliveryBanner } from './components/IraqDeliveryBanner';
import { ProductModal } from './components/ProductModal';
import {
  DeliveryInfoModal,
  NotificationsModal,
  SearchModal,
  SideMenuDrawer,
} from './components/StoreOverlays';
import { CategoriesView } from './components/CategoriesView';
import { CartView } from './components/CartView';
import { FavoritesView } from './components/FavoritesView';
import { AccountView } from './components/AccountView';
import { WalliAiModal } from './components/WalliAiModal';
import { WallpapersView } from './components/WallpapersView';
import { WallpapersHomeTeaser } from './components/WallpapersHomeTeaser';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEYS = {
  CART: 'walli_store_cart_v4',
  FAVORITES: 'walli_store_favs_v4',
  ORDERS: 'walli_store_orders_v4',
  WALLPAPER_FAVS: 'walli_store_wp_favs_v1',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);
  const [isWalliAiOpen, setIsWalliAiOpen] = useState(false);
  const [walliAiInitialQuery, setWalliAiInitialQuery] = useState('');
  const [selectedWallpaperCategory, setSelectedWallpaperCategory] =
    useState<WallpaperCategoryId>('all');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((item): item is CartItem => Boolean(item && item.product && item.product.id))
            .map((item) => {
              const normalizedId =
                item.product.id === 'parwin-curler-lr' ? 'parwin-curler-210m' : item.product.id;
              const resolved = PRODUCTS.find((p) => p.id === normalizedId) || item.product;
              const qty = typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1;
              const cappedQty =
                typeof resolved.stockCount === 'number'
                  ? Math.min(resolved.stockCount, qty)
                  : qty;
              return {
                ...item,
                quantity: cappedQty,
                product: resolved,
              };
            });
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return Array.from(
            new Set(
              parsed
                .filter((id): id is string => typeof id === 'string')
                .map((id) => (id === 'parwin-curler-lr' ? 'parwin-curler-210m' : id))
            )
          );
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_ORDERS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [favoriteWallpapers, setFavoriteWallpapers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WALLPAPER_FAVS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is string => typeof id === 'string');
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WALLPAPER_FAVS, JSON.stringify(favoriteWallpapers));
    } catch {
      // ignore
    }
  }, [favoriteWallpapers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  const addToCart = (product: Product, quantity = 1, variant?: string) => {
    const chosenVariant = variant || product.variants?.[0];
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedVariant === chosenVariant
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        const nextQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity:
            typeof product.stockCount === 'number'
              ? Math.min(product.stockCount, nextQty)
              : nextQty,
        };
        return updated;
      }
      const initialQty =
        typeof product.stockCount === 'number'
          ? Math.min(product.stockCount, quantity)
          : quantity;
      return [...prev, { product, quantity: initialQty, selectedVariant: chosenVariant }];
    });
    showToast(`تمت إضافة "${product.name}" إلى سلة التسوق`);
  };

  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1, product.variants?.[0]);
  };

  const handleUpdateQty = (productId: string, variant: string | undefined, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.selectedVariant === variant) {
            const nextQty = item.quantity + delta;
            const capped =
              typeof item.product.stockCount === 'number'
                ? Math.min(item.product.stockCount, nextQty)
                : nextQty;
            return { ...item, quantity: capped };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string | undefined) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.selectedVariant === variant))
    );
  };

  const handleToggleWallpaperFavorite = (wallpaperId: string) => {
    setFavoriteWallpapers((prev) => {
      const exists = prev.includes(wallpaperId);
      const next = exists ? prev.filter((id) => id !== wallpaperId) : [...prev, wallpaperId];
      showToast(exists ? 'تمت إزالة الخلفية من المفضلة' : 'تم حفظ الخلفية في المفضلة');
      return next;
    });
  };

  const handleOpenWallpapers = (category: WallpaperCategoryId = 'all') => {
    setSelectedWallpaperCategory(category);
    setActiveTab('wallpapers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handlePlaceOrder = (
    draft: Omit<OrderRecord, 'id' | 'date' | 'status'>
  ): OrderRecord => {
    const newOrder: OrderRecord = {
      ...draft,
      id: `WI-${Math.floor(5000 + Math.random() * 4999)}`,
      date: new Date().toISOString().slice(0, 10),
      status: 'قيد التجهيز',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setNotifications((prev) => [
      {
        id: `order-${newOrder.id}`,
        title: `تم استلام طلبك #${newOrder.id}`,
        message: `سيتم تجهيز طلبك وإرساله إلى ${newOrder.governorate} خلال ساعات.`,
        time: 'الآن',
        read: false,
        type: 'order',
      },
      ...prev,
    ]);
    return newOrder;
  };

  const handleHeroAction = (slide: BannerSlide) => {
    if (slide.featuredProductId) {
      const target = PRODUCTS.find((p) => p.id === slide.featuredProductId);
      if (target) {
        setSelectedProduct(target);
        return;
      }
    }
    setSelectedCategory(slide.targetCategory);
    setActiveTab('categories');
  };

  const handleQuickCategorySelect = (catId: CategoryId) => {
    setSelectedCategory(catId);
    setActiveTab('categories');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller);
  const allNewArrivals = PRODUCTS.filter((p) => !p.isBestSeller).reverse();
  const newArrivals = allNewArrivals.slice(0, 8);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-white pb-20 sm:pb-24">
      {/* Top App Bar (compact height <= 56px on mobile) */}
      <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#050608]/88 backdrop-blur-md border-b border-white/10">
        <div
          dir="ltr"
          className="max-w-5xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2"
        >
          {/* Left: Menu Trigger */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="فتح القائمة"
            className="w-11 h-11 rounded-xl hover:bg-sky-500/10 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Center: WALL-i Store Brand Logo */}
          <BrandLogo
            size="sm"
            onClick={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* Right: Notifications Bell + Search Icon */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(true)}
              aria-label="الإشعارات"
              className="relative w-11 h-11 rounded-xl hover:bg-sky-500/10 text-white flex items-center justify-center transition-colors"
            >
              <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center shadow-md tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="البحث"
              className="w-11 h-11 rounded-xl hover:bg-sky-500/10 text-white flex items-center justify-center transition-colors"
            >
              <Search className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5">
        {activeTab === 'home' && (
          <div className="space-y-4 sm:space-y-6">
            {/* 1. Hero Promotional Carousel */}
            <HeroBanner onAction={handleHeroAction} />

            {/* 2. 5 Quick Category Tiles */}
            <CategoryQuickStrip
              activeCategory="all"
              onSelectCategory={handleQuickCategorySelect}
            />

            {/* 2b. 3D Volumetric Curated Promotional Carousel */}
            <Showcase3DCarousel
              onSelectProduct={setSelectedProduct}
              onAddToCart={handleQuickAdd}
            />

            {/* 3. Best Sellers Section (الأكثر مبيعاً 🔥 + عرض الكل) */}
            <section aria-label="الأكثر مبيعاً" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-base sm:text-xl font-extrabold text-white">
                  <span>الأكثر مبيعاً</span>
                  <Flame className="w-5 h-5 text-orange-400 fill-orange-500" aria-hidden="true" />
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setActiveTab('categories');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-sky-400 hover:text-sky-300 transition-colors py-1 px-2 rounded-lg hover:bg-sky-500/10 whitespace-nowrap"
                >
                  <span>عرض الكل</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Best sellers grid matching the current 4-product catalog */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {bestSellers.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setSelectedProduct}
                    onAddToCart={handleQuickAdd}
                  />
                ))}
              </div>
            </section>

            {/* 3b. New Arrivals Section (وصلنا حديثاً ✨) */}
            {newArrivals.length > 0 && (
              <section aria-label="وصلنا حديثاً" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-base sm:text-xl font-extrabold text-white">
                    <span>وصلنا حديثاً</span>
                    <Sparkles className="w-5 h-5 text-sky-400" aria-hidden="true" />
                  </h2>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setActiveTab('categories');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-sky-400 hover:text-sky-300 transition-colors py-1 px-2 rounded-lg hover:bg-sky-500/10 whitespace-nowrap"
                  >
                    <span>تصفح الأقسام</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {newArrivals.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={setSelectedProduct}
                      onAddToCart={handleQuickAdd}
                    />
                  ))}
                </div>

                {allNewArrivals.length > newArrivals.length && (
                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setActiveTab('categories');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#0d1017] hover:bg-sky-500/15 border border-sky-400/35 text-xs sm:text-sm font-bold text-sky-300 hover:text-white transition-colors"
                    >
                      <span>عرض جميع المنتجات ({PRODUCTS.length})</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* 3c. Curated Wallpapers Categories Teaser */}
            <WallpapersHomeTeaser onOpenWallpapers={handleOpenWallpapers} />

            {/* 4. Iraq Fast Delivery Banner */}
            <IraqDeliveryBanner onClick={() => setIsDeliveryOpen(true)} />
          </div>
        )}

        {activeTab === 'categories' && (
          <CategoriesView
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={setSelectedProduct}
            onAddToCart={handleQuickAdd}
          />
        )}

        {activeTab === 'wallpapers' && (
          <WallpapersView
            initialCategory={selectedWallpaperCategory}
            favoriteIds={favoriteWallpapers}
            onToggleFavorite={handleToggleWallpaperFavorite}
            onNotify={showToast}
            onBackHome={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'cart' && (
          <CartView
            items={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveCartItem}
            onPlaceOrder={handlePlaceOrder}
            onBrowseStore={() => {
              setSelectedCategory('all');
              setActiveTab('categories');
            }}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            favoriteIds={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectProduct={setSelectedProduct}
            onAddToCart={handleQuickAdd}
            onBrowseStore={() => {
              setSelectedCategory('all');
              setActiveTab('categories');
            }}
          />
        )}

        {activeTab === 'account' && (
          <AccountView
            orders={orders}
            onOpenDeliveryInfo={() => setIsDeliveryOpen(true)}
          />
        )}
      </main>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-xl bg-[#0c0e14]/95 border border-sky-400/45 text-xs sm:text-sm font-semibold text-white shadow-[0_10px_30px_rgba(0,0,0,0.7)] backdrop-blur-md whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {/* Live Offline Status Indicator */}
      <OfflineIndicator />

      {/* Floating Walli store Ai Assistant Button */}
      <button
        type="button"
        onClick={() => {
          setWalliAiInitialQuery('');
          setIsWalliAiOpen(true);
        }}
        aria-label="فتح مساعد البحث الذكي Walli store Ai"
        className="fixed bottom-[72px] sm:bottom-[80px] left-3 sm:left-5 z-30 inline-flex items-center gap-2 h-11 px-3.5 rounded-2xl bg-gradient-to-r from-[#0055dd] to-[#008cff] hover:from-[#0066ff] hover:to-[#0ea5e9] border border-sky-300/40 text-white shadow-[0_10px_28px_rgba(0,119,255,0.48)] active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
      >
        <Bot className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
        <span dir="ltr" className="font-latin text-xs sm:text-sm font-extrabold tracking-tight">
          Walli store Ai
        </span>
      </button>

      {/* Fixed Bottom Navigation Bar (5 Tabs matching screenshot visual order left-to-right) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-0 left-0 right-0 z-40 h-15 sm:h-16 bg-[#050608]/95 backdrop-blur-md border-t border-white/12 shadow-[0_-6px_24px_rgba(0,0,0,0.6)]"
      >
        <div
          dir="ltr"
          className="max-w-5xl mx-auto h-full grid grid-cols-5 items-center px-1 sm:px-6"
        >
          {[
            { id: 'home' as TabId, label: 'الرئيسية', Icon: Home },
            { id: 'categories' as TabId, label: 'الأقسام', Icon: LayoutGrid },
            { id: 'cart' as TabId, label: 'سلة التسوق', Icon: ShoppingCart, badge: cartCount },
            { id: 'favorites' as TabId, label: 'المفضلة', Icon: Heart },
            { id: 'account' as TabId, label: 'حسابي', Icon: User },
          ].map(({ id, label, Icon, badge }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isActive ? 'text-sky-400' : 'text-slate-300 hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 sm:w-[22px] sm:h-[22px] ${
                      isActive && id === 'home' ? 'fill-sky-400 text-sky-400' : ''
                    }`}
                  />
                  {typeof badge === 'number' && badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center shadow-md tabular-nums">
                      {badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] sm:text-xs font-semibold whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Overlays */}
      <ProductModal
        product={selectedProduct}
        isFavorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={addToCart}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={setSelectedProduct}
        onQuickAdd={handleQuickAdd}
        onOpenAiSearch={(q) => {
          setWalliAiInitialQuery(q);
          setIsWalliAiOpen(true);
        }}
      />

      <WalliAiModal
        isOpen={isWalliAiOpen}
        initialQuery={walliAiInitialQuery}
        onClose={() => {
          setIsWalliAiOpen(false);
          setWalliAiInitialQuery('');
        }}
        onSelectProduct={setSelectedProduct}
        onAddToCart={handleQuickAdd}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        notifications={notifications}
        onClose={() => setIsNotificationsOpen(false)}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onMarkOneRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          )
        }
      />

      <SideMenuDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onSelectCategory={handleQuickCategorySelect}
        onSelectTab={setActiveTab}
        onOpenDelivery={() => setIsDeliveryOpen(true)}
      />

      <DeliveryInfoModal
        isOpen={isDeliveryOpen}
        onClose={() => setIsDeliveryOpen(false)}
      />
    </div>
  );
}
