import React, { useEffect, useState } from 'react';
import { ChevronLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { BANNER_SLIDES, resolveAssetUrl } from '../data/storeData';
import { BannerSlide } from '../types';

interface HeroBannerProps {
  onAction: (slide: BannerSlide) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onAction }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const activeSlide = BANNER_SLIDES[activeIndex];
  const isMainBrandSlide = activeSlide.id === 'slide-1';

  return (
    <section aria-label="العروض المميزة" className="w-full">
      <div className="relative w-full h-48 sm:h-64 md:h-72 rounded-2xl overflow-hidden border border-white/15 bg-[#060709] shadow-[0_16px_44px_-12px_rgba(0,0,0,0.9)]">
        {/* Obsidian Studio Backdrop (Upper matte wall + Lower glossy reflective floor) */}
        <img
          src={resolveAssetUrl(isMainBrandSlide ? activeSlide.image : BANNER_SLIDES[0].image)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-bottom opacity-95"
        />

        {/* Glossy studio horizon reflection overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-black/80 via-[#0d1017]/40 to-white/[0.04] border-t border-white/[0.06]"
        />

        {isMainBrandSlide ? (
          /* Left showcase matching the attached WALLI - STORE obsidian callout style */
          <div
            dir="ltr"
            className="absolute inset-y-0 left-0 w-[52%] sm:w-[50%] flex flex-col items-center justify-center px-2 sm:px-6 pointer-events-none select-none"
          >
            {/* Engraved Metallic Serif Title: WALLI - STORE */}
            <div className="mb-1 sm:mb-2.5 text-center">
              <span className="font-engraved text-sm sm:text-xl md:text-2xl tracking-[0.18em] font-medium bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                WALLI - STORE
              </span>
            </div>

            {/* Minimal Obsidian Display Pedestal + Hairline L-Callout Accents */}
            <div className="relative flex items-center justify-center w-full max-w-[260px] sm:max-w-[330px] h-24 sm:h-36">
              {/* Top-left callout (desktop/tablet + compact mobile) */}
              <div className="hidden sm:flex flex-col items-end absolute top-1 left-0">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-200 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                  <span>منتجات أصلية</span>
                  <ShieldCheck className="w-3 h-3 text-sky-300" />
                </div>
                <svg width="46" height="28" viewBox="0 0 46 28" className="mt-0.5 text-white/55">
                  <path d="M8 2 V22 H42" fill="none" stroke="currentColor" strokeWidth="1" />
                  <circle cx="42" cy="22" r="2.2" fill="#FFFFFF" />
                </svg>
              </div>

              {/* Top-right callout */}
              <div className="hidden sm:flex flex-col items-start absolute top-1 right-0">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-200 font-medium">
                  <Sparkles className="w-3 h-3 text-sky-300" />
                  <span>تصميم عصري</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                </div>
                <svg width="46" height="28" viewBox="0 0 46 28" className="mt-0.5 text-white/55">
                  <path d="M38 2 V22 H4" fill="none" stroke="currentColor" strokeWidth="1" />
                  <circle cx="4" cy="22" r="2.2" fill="#FFFFFF" />
                </svg>
              </div>

              {/* Center sleek dark obsidian cube pedestal + reflection */}
              <div className="relative flex flex-col items-center">
                <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl border border-white/25 bg-gradient-to-br from-white/[0.12] via-[#11141c]/80 to-black/90 backdrop-blur-md shadow-[0_14px_30px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.28)] flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(56,189,248,0.22),transparent_60%)]" />
                  <span className="font-engraved text-base sm:text-2xl font-semibold tracking-widest text-white/95 relative z-10">
                    W
                  </span>
                  <span className="mt-0.5 text-[7px] sm:text-[9px] tracking-[0.22em] text-sky-300/90 font-latin uppercase relative z-10">
                    EVERYTHING
                  </span>
                </div>
                {/* Soft floor reflection */}
                <div className="w-14 sm:w-20 h-2.5 sm:h-3 rounded-full bg-sky-400/15 blur-md -mt-1" />
              </div>
            </div>
          </div>
        ) : (
          /* Featured Product Slide inside Obsidian Studio */
          <div className="absolute inset-y-0 left-0 w-[48%] sm:w-[45%] flex items-center justify-center p-3 sm:p-6">
            <img
              src={resolveAssetUrl(activeSlide.image)}
              alt={`${activeSlide.titleLead} ${activeSlide.titleHighlight}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] transition-opacity duration-500"
            />
          </div>
        )}

        {/* Measured Scrim for Crisp Arabic Typography Legibility (RTL: text sits on right) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#050608]/95 via-[#07080c]/65 to-transparent"
        />

        {/* Content Overlay (Right side in RTL) */}
        <div className="relative z-10 h-full flex flex-col justify-center items-start px-5 sm:px-10 max-w-[58%] sm:max-w-md">
          <h1 className="text-lg sm:text-3xl md:text-4xl font-extrabold text-white leading-tight tracking-tight [text-wrap:balance] drop-shadow-sm">
            {activeSlide.titleLead}
            <span className="block text-sky-400 mt-0.5">{activeSlide.titleHighlight}</span>
          </h1>

          <button
            type="button"
            onClick={() => onAction(activeSlide)}
            className="mt-3 sm:mt-5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0066ff] to-[#0099ff] hover:from-[#0077ff] hover:to-[#0ea5e9] px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_6px_20px_rgba(0,136,255,0.45)] border border-sky-300/35 active:scale-95 transition-all whitespace-nowrap"
          >
            <span>{activeSlide.ctaLabel}</span>
            <ChevronLeft className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* 4 Carousel Dots */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5" role="tablist" aria-label="شرائح العرض">
        {BANNER_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`عرض ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isActive ? 'w-6 bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.7)]' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
};
