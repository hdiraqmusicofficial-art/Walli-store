import React from 'react';
import { ArrowLeft, Image as ImageIcon } from 'lucide-react';
import type { WallpaperCategoryId } from '../types';
import { WALLPAPERS, WALLPAPER_CATEGORIES } from '../data/wallpapersData';
import { WallpaperMedia } from './WallpaperArt';

interface WallpapersHomeTeaserProps {
  onOpenWallpapers: (category?: WallpaperCategoryId) => void;
}

const FEATURED_CATEGORY_IDS: WallpaperCategoryId[] = ['nature', 'space', 'cars', 'abstract'];

export const WallpapersHomeTeaser: React.FC<WallpapersHomeTeaserProps> = ({
  onOpenWallpapers,
}) => {
  return (
    <section aria-label="خلفيات الشاشة المصنفة" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h2 className="flex items-center gap-2 text-base sm:text-xl font-extrabold text-white">
            <ImageIcon className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <span>خلفيات Wall-i Store</span>
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400">
            الطبيعة · الفضاء · السيارات · التصميمات التجريدية
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenWallpapers('all')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-sky-400 hover:text-sky-300 transition-colors py-1 px-2 rounded-lg hover:bg-sky-500/10 whitespace-nowrap"
        >
          <span>تصفح الكل</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {FEATURED_CATEGORY_IDS.map((catId) => {
          const category = WALLPAPER_CATEGORIES.find((c) => c.id === catId);
          const cover = WALLPAPERS.find((wp) => wp.category === catId);
          const count = WALLPAPERS.filter((wp) => wp.category === catId).length;
          if (!category || !cover) return null;

          return (
            <button
              key={catId}
              type="button"
              onClick={() => onOpenWallpapers(catId)}
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#07090e] border border-white/12 hover:border-sky-400/55 text-right transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <div className="w-full h-full transition-transform duration-300 group-hover:scale-105">
                <WallpaperMedia wallpaper={cover} />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 space-y-0.5">
                <p className="text-sm font-extrabold text-white leading-tight">{category.label}</p>
                <p className="text-[11px] text-slate-300 tabular-nums">
                  {count} خلفيات · {category.englishLabel}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
