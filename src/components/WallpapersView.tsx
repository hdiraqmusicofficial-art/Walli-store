import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Heart,
  Image as ImageIcon,
  Layers,
  Mountain,
  Orbit,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import type { WallpaperCategoryId, WallpaperItem } from '../types';
import {
  WALLPAPERS,
  WALLPAPER_CATEGORIES,
  getWallpaperCategoryLabel,
} from '../data/wallpapersData';
import { WallpaperMedia, downloadWallpaper } from './WallpaperArt';

interface WallpapersViewProps {
  initialCategory?: WallpaperCategoryId;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onNotify: (message: string) => void;
  onBackHome: () => void;
}

type SortMode = 'newest' | 'popular' | 'resolution';

const CATEGORY_ICONS: Record<WallpaperCategoryId, React.ReactNode> = {
  all: <Layers className="w-4 h-4" />,
  nature: <Mountain className="w-4 h-4" />,
  space: <Orbit className="w-4 h-4" />,
  cars: <Car className="w-4 h-4" />,
  abstract: <ImageIcon className="w-4 h-4" />,
  architecture: <Building2 className="w-4 h-4" />,
  minimal: <Circle className="w-4 h-4" />,
};

export const WallpapersView: React.FC<WallpapersViewProps> = ({
  initialCategory = 'all',
  favoriteIds,
  onToggleFavorite,
  onNotify,
  onBackHome,
}) => {
  const [activeCategory, setActiveCategory] = useState<WallpaperCategoryId>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [onlyOled, setOnlyOled] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [lockScreenPreview, setLockScreenPreview] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    setActiveCategory(initialCategory);
  }, [initialCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<WallpaperCategoryId, number> = {
      all: WALLPAPERS.length,
      nature: 0,
      space: 0,
      cars: 0,
      abstract: 0,
      architecture: 0,
      minimal: 0,
    };
    for (const wp of WALLPAPERS) {
      counts[wp.category] += 1;
    }
    return counts;
  }, []);

  const filteredWallpapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = WALLPAPERS.filter((wp) => {
      if (activeCategory !== 'all' && wp.category !== activeCategory) return false;
      if (onlyFavorites && !favoriteIds.includes(wp.id)) return false;
      if (onlyOled && !wp.isOled) return false;
      if (q) {
        const hay = `${wp.title} ${wp.englishTitle} ${getWallpaperCategoryLabel(wp.category)} ${wp.description} ${wp.resolution}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortMode === 'popular') {
      sorted.sort((a, b) => b.savesCount - a.savesCount);
    } else if (sortMode === 'resolution') {
      sorted.sort((a, b) => {
        const aScore = a.resolution.includes('4K') ? 2 : 1;
        const bScore = b.resolution.includes('4K') ? 2 : 1;
        return bScore - aScore || b.savesCount - a.savesCount;
      });
    } else {
      sorted.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
    }
    return sorted;
  }, [activeCategory, searchQuery, sortMode, onlyFavorites, onlyOled, favoriteIds]);

  const previewIndex = useMemo(() => {
    if (!previewId) return -1;
    return filteredWallpapers.findIndex((wp) => wp.id === previewId);
  }, [previewId, filteredWallpapers]);

  const activeWallpaper: WallpaperItem | null =
    previewIndex >= 0
      ? filteredWallpapers[previewIndex]
      : previewId
        ? WALLPAPERS.find((wp) => wp.id === previewId) || null
        : null;

  useEffect(() => {
    if (!activeWallpaper) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewId(null);
      } else if (e.key === 'ArrowLeft' && filteredWallpapers.length > 1) {
        const nextIdx = (previewIndex + 1) % filteredWallpapers.length;
        setPreviewId(filteredWallpapers[nextIdx].id);
      } else if (e.key === 'ArrowRight' && filteredWallpapers.length > 1) {
        const prevIdx = (previewIndex - 1 + filteredWallpapers.length) % filteredWallpapers.length;
        setPreviewId(filteredWallpapers[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWallpaper, previewIndex, filteredWallpapers]);

  const handleDownload = async (wallpaper: WallpaperItem) => {
    if (isDownloading) return;
    setIsDownloading(true);
    const ok = await downloadWallpaper(wallpaper);
    setIsDownloading(false);
    if (ok) {
      onNotify(`تم تحميل خلفية "${wallpaper.title}" بنجاح`);
    } else {
      onNotify('تعذر تحميل الخلفية حالياً، يمكنك فتحها وحفظها مباشرة.');
    }
  };

  const visualCategoryCards = WALLPAPER_CATEGORIES.filter((c) => c.id !== 'all');

  const sampleCoverByCategory = useMemo(() => {
    const map = new Map<WallpaperCategoryId, WallpaperItem>();
    for (const wp of WALLPAPERS) {
      if (!map.has(wp.category)) map.set(wp.category, wp);
    }
    return map;
  }, []);

  const currentTime = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
    } catch {
      return '09:41';
    }
  }, [previewId]);

  const currentDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-IQ', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }).format(new Date());
    } catch {
      return 'اليوم';
    }
  }, [previewId]);

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/10">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors mb-1"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة إلى المتجر</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight [text-wrap:balance]">
            تصنيفات الخلفيات المختارة
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
            تصفّح خلفيات عالية الدقة مصنّفة حسب الطبيعة، الفضاء، السيارات، والتصميمات التجريدية مع معاينة شاشة القفل وتحميل مباشر.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums shrink-0">
          <span>{WALLPAPERS.length} خلفية</span>
          <span aria-hidden="true">·</span>
          <span>{visualCategoryCards.length} تصنيفات</span>
          <span aria-hidden="true">·</span>
          <span>{favoriteIds.length} محفوظة</span>
        </div>
      </header>

      {/* Visual Category Showcase Cards */}
      <section aria-label="أقسام الخلفيات" className="space-y-3">
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible">
          {visualCategoryCards.map((cat) => {
            const cover = sampleCoverByCategory.get(cat.id);
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(isSelected ? 'all' : cat.id)}
                className={`group relative shrink-0 w-36 sm:w-40 lg:w-auto h-28 rounded-2xl overflow-hidden text-right border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isSelected
                    ? 'border-sky-400 shadow-[0_0_24px_rgba(14,165,233,0.3)]'
                    : 'border-white/12 hover:border-sky-400/50'
                }`}
              >
                {cover && (
                  <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-105">
                    <WallpaperMedia wallpaper={cover} />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-t transition-opacity ${
                    isSelected
                      ? 'from-[#030712]/95 via-[#030712]/55 to-sky-950/20'
                      : 'from-black/90 via-black/45 to-black/15'
                  }`}
                />
                <div className="relative z-10 h-full p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-sky-300">
                    {CATEGORY_ICONS[cat.id]}
                    <span className="text-[11px] font-semibold text-slate-200 tabular-nums">
                      {categoryCounts[cat.id]}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white leading-snug whitespace-nowrap truncate">
                      {cat.label}
                    </p>
                    <p className="text-[10px] text-slate-300/90 leading-tight truncate mt-0.5">
                      {cat.englishLabel}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section
        aria-label="أدوات التصفية والبحث"
        className="rounded-2xl bg-[#090c12] border border-white/10 p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الخلفية أو القسم (مثال: الشفق، سيارة، سديم)..."
              aria-label="البحث في الخلفيات"
              className="w-full h-10 pr-10 pl-3 rounded-xl bg-[#050608] border border-white/12 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
            />
          </div>

          {/* Sort + Toggles */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="ترتيب الخلفيات"
              className="h-10 px-3 rounded-xl bg-[#050608] border border-white/12 text-xs font-semibold text-slate-200 focus:outline-none focus:border-sky-400"
            >
              <option value="newest">الأحدث</option>
              <option value="popular">الأكثر حفظاً</option>
              <option value="resolution">دقة 4K أولاً</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyOled((v) => !v)}
              className={`h-10 px-3.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                onlyOled
                  ? 'bg-[#0077ff] border-sky-400 text-white'
                  : 'bg-[#050608] border-white/12 text-slate-300 hover:text-white'
              }`}
            >
              OLED فقط
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`h-10 px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                onlyFavorites
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : 'bg-[#050608] border-white/12 text-slate-300 hover:text-white'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-white' : ''}`} />
              <span>المحفوظة ({favoriteIds.length})</span>
            </button>
          </div>
        </div>

        {/* Category Filter Segmented Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {WALLPAPER_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isActive
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                    : 'bg-transparent text-slate-400 border border-transparent hover:text-white hover:bg-white/5'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Gallery Grid */}
      {filteredWallpapers.length === 0 ? (
        <div className="rounded-2xl bg-[#090c12] border border-white/10 p-10 text-center space-y-3">
          <ImageIcon className="w-9 h-9 text-slate-500 mx-auto" />
          <h2 className="text-base font-bold text-white">لا توجد خلفيات مطابقة للتصفية</h2>
          <p className="text-xs sm:text-sm text-slate-400">
            جرّب تغيير التصنيف أو مسح كلمة البحث لعرض جميع الخلفيات المتوفرة.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
              setOnlyFavorites(false);
              setOnlyOled(false);
            }}
            className="h-10 px-5 rounded-xl bg-[#0077ff] hover:bg-[#008cff] text-white text-xs font-bold transition-colors"
          >
            إعادة ضبط التصفيات
          </button>
        </div>
      ) : (
        <section
          aria-label="نتائج الخلفيات"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {filteredWallpapers.map((wp) => {
            const isFav = favoriteIds.includes(wp.id);
            return (
              <article
                key={wp.id}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-[#07090e] border border-white/12 hover:border-sky-400/50 transition-all"
              >
                <button
                  type="button"
                  onClick={() => {
                    setLockScreenPreview(false);
                    setPreviewId(wp.id);
                  }}
                  aria-label={`معاينة خلفية ${wp.title}`}
                  className="absolute inset-0 w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400"
                >
                  <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
                    <WallpaperMedia wallpaper={wp} />
                  </div>
                </button>

                {/* Top action: Favorite Heart */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(wp.id);
                  }}
                  aria-label={isFav ? `إزالة ${wp.title} من المفضلة` : `حفظ ${wp.title} في المفضلة`}
                  className={`absolute top-2.5 left-2.5 z-10 w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md border transition-colors ${
                    isFav
                      ? 'bg-rose-600/90 border-rose-300/60 text-white'
                      : 'bg-black/55 border-white/15 text-slate-100 hover:bg-black/75'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
                </button>

                {/* Bottom Measured Scrim + Clean Unboxed Metadata */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 pt-12 bg-gradient-to-t from-black/90 via-black/55 to-transparent space-y-0.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white leading-snug truncate">
                    {wp.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-300 tabular-nums">
                    <span className="truncate">{getWallpaperCategoryLabel(wp.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{wp.resolution}</span>
                    {wp.isOled && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-300 shrink-0">OLED</span>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Fullscreen Lightbox & Phone Lock Screen Preview */}
      {activeWallpaper && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setPreviewId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`معاينة ${activeWallpaper.title}`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[92vh] grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
          >
            {/* Preview Canvas */}
            <div className="md:col-span-6 flex items-center justify-center relative">
              {filteredWallpapers.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const prevIdx =
                      (previewIndex - 1 + filteredWallpapers.length) % filteredWallpapers.length;
                    setPreviewId(filteredWallpapers[prevIdx].id);
                  }}
                  aria-label="الخلفية السابقة"
                  className="absolute right-1 sm:-right-4 z-20 w-10 h-10 rounded-xl bg-black/70 hover:bg-sky-500/30 border border-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              <div
                className={`relative aspect-[9/16] h-[52vh] sm:h-[72vh] max-h-[680px] rounded-[2rem] overflow-hidden bg-[#050608] transition-all ${
                  lockScreenPreview
                    ? 'border-[6px] border-[#1f2430] shadow-[0_24px_60px_rgba(0,0,0,0.9)]'
                    : 'border border-white/20 shadow-2xl'
                }`}
              >
                <WallpaperMedia wallpaper={activeWallpaper} />

                {lockScreenPreview && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-6 bg-gradient-to-b from-black/45 via-transparent to-black/45">
                    <div className="text-center pt-4">
                      <p className="text-xs font-medium text-white/90">{currentDate}</p>
                      <p
                        dir="ltr"
                        className="font-latin text-5xl sm:text-6xl font-bold text-white tracking-tight tabular-nums drop-shadow-md mt-1"
                      >
                        {currentTime}
                      </p>
                    </div>
                    <div className="mx-auto w-28 h-1 rounded-full bg-white/75" />
                  </div>
                )}
              </div>

              {filteredWallpapers.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (previewIndex + 1) % filteredWallpapers.length;
                    setPreviewId(filteredWallpapers[nextIdx].id);
                  }}
                  aria-label="الخلفية التالية"
                  className="absolute left-1 sm:-left-4 z-20 w-10 h-10 rounded-xl bg-black/70 hover:bg-sky-500/30 border border-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Metadata & Actions Panel */}
            <div className="md:col-span-6 rounded-2xl bg-[#090c12] border border-white/12 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-sky-400 font-semibold">
                    {getWallpaperCategoryLabel(activeWallpaper.category)}
                    <span className="mx-1.5 text-slate-500">·</span>
                    <span dir="ltr" className="font-latin tabular-nums">
                      {activeWallpaper.resolution}
                    </span>
                  </p>
                  <h2 className="text-xl font-extrabold text-white mt-1">
                    {activeWallpaper.title}
                  </h2>
                  <p dir="ltr" className="text-xs text-slate-400 font-latin text-right mt-0.5">
                    {activeWallpaper.englishTitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewId(null)}
                  aria-label="إغلاق المعاينة"
                  className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeWallpaper.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10 text-xs text-slate-400 tabular-nums">
                <span>النسبة: {activeWallpaper.aspectRatio}</span>
                <span aria-hidden="true">·</span>
                <span>{activeWallpaper.savesCount} حفظ</span>
                <span aria-hidden="true">·</span>
                <span>{activeWallpaper.isOled ? 'متوافقة مع OLED' : 'ألوان طبيعية'}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">درجات اللون:</span>
                {activeWallpaper.palette.map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    className="w-5 h-5 rounded-md border border-white/25"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => void handleDownload(activeWallpaper)}
                  className="w-full h-11 rounded-xl bg-[#0077ff] hover:bg-[#008cff] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{isDownloading ? 'جارٍ التحضير...' : 'تحميل الخلفية'}</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setLockScreenPreview((v) => !v)}
                    className={`h-10 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      lockScreenPreview
                        ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                        : 'bg-[#050608] border-white/15 text-slate-200 hover:border-sky-400/40'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>{lockScreenPreview ? 'إلغاء شاشة القفل' : 'معاينة القفل'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(activeWallpaper.id)}
                    className={`h-10 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      favoriteIds.includes(activeWallpaper.id)
                        ? 'bg-rose-600/25 border-rose-400/60 text-rose-200'
                        : 'bg-[#050608] border-white/15 text-slate-200 hover:border-rose-400/40'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        favoriteIds.includes(activeWallpaper.id) ? 'fill-rose-400 text-rose-400' : ''
                      }`}
                    />
                    <span>
                      {favoriteIds.includes(activeWallpaper.id) ? 'في المفضلة' : 'حفظ بالمفضلة'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
