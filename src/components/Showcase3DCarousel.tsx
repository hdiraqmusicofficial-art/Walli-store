import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
  Pause,
  Play,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { CategoryId, Product } from '../types';
import {
  CATEGORIES,
  INSTAGRAM_ORDER_URL,
  PRODUCTS,
  formatIQD,
  resolveAssetUrl,
} from '../data/storeData';

interface Showcase3DCarouselProps {
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
}

type CuratedFilter = 'all' | 'electronics' | 'home_kitchen' | 'gaming' | 'phones_accessories';

const FILTER_TABS: { id: CuratedFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'electronics', label: 'إلكترونيات' },
  { id: 'home_kitchen', label: 'منزل ومطبخ' },
  { id: 'gaming', label: 'ألعاب' },
  { id: 'phones_accessories', label: 'هواتف' },
];

const CURATED_IDS: Record<CuratedFilter, string[]> = {
  all: [
    'benq-ms500-plus-projector',
    'dobe-quest3-charging-dock-oq3',
    'ugreen-18w-uk-fast-charger',
    'hot-air-comb-5in1-styler',
    'x9-visualizable-smart-doorbell',
    'clatronic-coffee-maker-titanium',
    'r6-livestreaming-ring-light-stand',
    'belavi-led-lantern-station',
  ],
  electronics: [
    'benq-ms500-plus-projector',
    'hot-air-comb-5in1-styler',
    'x9-visualizable-smart-doorbell',
    'mirascreen-e9-wireless-receiver',
    'ugreen-25g-usb-ethernet-adapter',
    'moes-006-smart-thermostat',
  ],
  home_kitchen: [
    'clatronic-coffee-maker-titanium',
    'proficook-beef-steaker-1178',
    'smart-table-water-dispenser',
    'belavi-led-lantern-station',
    'proficook-toaster-pc-ta-1073',
    'digital-water-timer-2outlet',
  ],
  gaming: [
    'dobe-quest3-charging-dock-oq3',
    'fast-push-astronaut-console',
    'tuosiqi-cat-puzzle-console',
    'kids-toy-kitchen-mixer-yh129',
    'pin-art-3d-sculpture-board',
    'boxiki-kids-funphone-toy',
  ],
  phones_accessories: [
    'ugreen-18w-uk-fast-charger',
    'r6-livestreaming-ring-light-stand',
    's80-wireless-charging-station',
    'm4-4096-active-stylus-pen',
    'wireless-charger-3in1-15w',
    'elago-classic-apple-pencil-case',
  ],
};

function getCategoryLabel(category: Product['category']): string {
  return CATEGORIES.find((c) => c.id === category)?.label || 'منتج مميز';
}

function normalizeAngle(deg: number): number {
  let a = deg % 360;
  if (a < 0) a += 360;
  return a;
}

export const Showcase3DCarousel: React.FC<Showcase3DCarouselProps> = ({
  onSelectProduct,
  onAddToCart,
}) => {
  const [filter, setFilter] = useState<CuratedFilter>('all');
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(900);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Live 3D rotation angle & DOM refs for silky 60fps updates without React re-render per frame
  const stageRef = useRef<HTMLDivElement | null>(null);
  const drumRef = useRef<HTMLDivElement | null>(null);
  const floorRingRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const angleRef = useRef(0);
  const targetAngleRef = useRef<number | null>(null);
  const velocityRef = useRef(0);
  const cameraPitchRef = useRef(-6);
  const targetPitchRef = useRef(-6);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartAngleRef = useRef(0);
  const lastDragXRef = useRef(0);
  const lastDragTimeRef = useRef(0);
  const didDragMoveRef = useRef(false);
  const activeIndexRef = useRef(0);

  const items = useMemo(() => {
    const idOrder = CURATED_IDS[filter];
    const resolved = idOrder
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));

    if (resolved.length >= 6) return resolved;

    const pool = PRODUCTS.filter((p) => {
      if (resolved.some((r) => r.id === p.id)) return false;
      if (filter === 'all') return Boolean(p.isBestSeller || typeof p.price === 'number');
      return p.category === (filter as CategoryId);
    });
    return [...resolved, ...pool].slice(0, 6);
  }, [filter]);

  const count = items.length;
  const stepDeg = 360 / count;

  // Responsive 3D cylinder geometry
  const isCompact = stageWidth < 520;
  const isTablet = stageWidth >= 520 && stageWidth < 820;
  const cardWidth = isCompact ? 156 : isTablet ? 186 : 210;
  const cardHeight = isCompact ? 204 : isTablet ? 242 : 268;
  const radius = useMemo(() => {
    const minRadius = isCompact ? 175 : isTablet ? 245 : 310;
    const computed = Math.round((cardWidth * count) / (2 * Math.PI) * 1.18);
    return Math.max(minRadius, Math.min(isCompact ? 225 : isTablet ? 310 : 395, computed));
  }, [cardWidth, count, isCompact, isTablet]);

  // Respect user reduced motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Measure container width dynamically
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => setStageWidth(el.clientWidth || 900);
    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset ring smoothly on filter change
  useEffect(() => {
    angleRef.current = 0;
    targetAngleRef.current = 0;
    velocityRef.current = 0;
    activeIndexRef.current = 0;
    setActiveIndex(0);
  }, [filter]);

  // Core GPU transform painter (runs inside requestAnimationFrame)
  const paintStage = useCallback(
    (angleDeg: number, pitchDeg: number) => {
      if (drumRef.current) {
        drumRef.current.style.transform = `translateZ(-${Math.round(radius * 0.42)}px) rotateX(${pitchDeg.toFixed(2)}deg) rotateY(${angleDeg.toFixed(2)}deg)`;
      }
      if (floorRingRef.current) {
        floorRingRef.current.style.transform = `translate(-50%, 0) rotateX(78deg) rotateZ(${(-angleDeg).toFixed(2)}deg)`;
      }

      let bestIdx = 0;
      let bestCos = -2;

      for (let i = 0; i < count; i++) {
        const cardEl = cardRefs.current[i];
        const baseDeg = i * stepDeg;
        const relDeg = baseDeg + angleDeg;
        const relRad = (relDeg * Math.PI) / 180;
        const cosVal = Math.cos(relRad);

        if (cosVal > bestCos) {
          bestCos = cosVal;
          bestIdx = i;
        }

        if (!cardEl) continue;

        // Smooth depth-driven aesthetics
        const normalizedDepth = (cosVal + 1) / 2; // 0 (back) -> 1 (front)
        const scale = 0.78 + normalizedDepth * 0.28;
        const opacity = 0.22 + Math.pow(normalizedDepth, 1.45) * 0.78;
        const brightness = 0.42 + Math.pow(normalizedDepth, 1.25) * 0.64;
        const elevationY = Math.round((1 - normalizedDepth) * 14);
        const zIndex = Math.round(normalizedDepth * 100);

        cardEl.style.transform = `translate(-50%, -50%) rotateY(${baseDeg}deg) translateZ(${radius}px) translateY(${elevationY}px) scale(${scale.toFixed(3)})`;
        cardEl.style.opacity = opacity.toFixed(3);
        cardEl.style.filter = `brightness(${brightness.toFixed(3)})`;
        cardEl.style.zIndex = String(zIndex);

        if (normalizedDepth > 0.96) {
          cardEl.dataset.active = 'true';
        } else {
          cardEl.dataset.active = 'false';
        }
      }

      if (bestIdx !== activeIndexRef.current) {
        activeIndexRef.current = bestIdx;
        setActiveIndex(bestIdx);
      }
    },
    [count, radius, stepDeg]
  );

  // Main 60fps animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime) / 1000;
      lastTime = now;

      // Smooth camera pitch damping
      cameraPitchRef.current += (targetPitchRef.current - cameraPitchRef.current) * Math.min(1, dt * 8);

      if (!isDraggingRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          if (Math.abs(diff) < 0.08) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
            velocityRef.current = 0;
          } else {
            angleRef.current += diff * Math.min(1, dt * 7.5);
          }
        } else if (Math.abs(velocityRef.current) > 0.4) {
          angleRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.08, dt);
          if (Math.abs(velocityRef.current) <= 4) {
            // Gently snap to nearest front product
            const nearestStep = Math.round(angleRef.current / stepDeg) * stepDeg;
            targetAngleRef.current = nearestStep;
            velocityRef.current = 0;
          }
        } else if (isAutoPlaying && !isHovered && !prefersReducedMotion) {
          // Graceful continuous showroom orbit
          angleRef.current -= dt * 11;
        }
      }

      paintStage(angleRef.current, cameraPitchRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    paintStage(angleRef.current, cameraPitchRef.current);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isAutoPlaying, isHovered, prefersReducedMotion, paintStage, stepDeg]);

  // Smooth step toward a specific index along the shortest angular arc
  const goToIndex = useCallback(
    (targetIdx: number) => {
      const desiredMod = normalizeAngle(-targetIdx * stepDeg);
      const currentMod = normalizeAngle(angleRef.current);
      let delta = desiredMod - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      velocityRef.current = 0;
      targetAngleRef.current = angleRef.current + delta;
    },
    [stepDeg]
  );

  const stepBy = useCallback(
    (direction: 1 | -1) => {
      velocityRef.current = 0;
      const base = targetAngleRef.current ?? Math.round(angleRef.current / stepDeg) * stepDeg;
      targetAngleRef.current = base + direction * stepDeg;
    },
    [stepDeg]
  );

  // Pointer drag-to-spin handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    didDragMoveRef.current = false;
    targetAngleRef.current = null;
    velocityRef.current = 0;
    dragStartXRef.current = e.clientX;
    dragStartAngleRef.current = angleRef.current;
    lastDragXRef.current = e.clientX;
    lastDragTimeRef.current = performance.now();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (el && e.pointerType === 'mouse') {
      const rect = el.getBoundingClientRect();
      const normY = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetPitchRef.current = -6 - normY * 7;
    }

    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      didDragMoveRef.current = true;
    }

    const sensitivity = isCompact ? 0.36 : 0.24;
    angleRef.current = dragStartAngleRef.current + dx * sensitivity;

    const now = performance.now();
    const dt = Math.max(8, now - lastDragTimeRef.current) / 1000;
    velocityRef.current = ((e.clientX - lastDragXRef.current) * sensitivity) / dt;
    lastDragXRef.current = e.clientX;
    lastDragTimeRef.current = now;
  };

  const endDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (Math.abs(velocityRef.current) < 18) {
      targetAngleRef.current = Math.round(angleRef.current / stepDeg) * stepDeg;
      velocityRef.current = 0;
    }
  };

  const handleCardClick = (product: Product, idx: number) => {
    if (didDragMoveRef.current) return;
    if (idx === activeIndexRef.current) {
      onSelectProduct(product);
    } else {
      goToIndex(idx);
    }
  };

  const activeProduct = items[activeIndex] || items[0];
  const hasPrice = typeof activeProduct?.price === 'number';

  return (
    <section
      aria-label="شريط إعلاني ثلاثي الأبعاد لمنتجات مختارة لك"
      className="relative w-full rounded-2xl overflow-hidden border border-white/12 bg-gradient-to-b from-[#0b0e15]/95 via-[#07090e]/98 to-[#050608]/98 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)]"
    >
      {/* Top Showroom Header + Need-Based Category Switcher */}
      <div className="relative z-20 px-4 sm:px-6 pt-4 sm:pt-5 pb-2 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base sm:text-xl font-extrabold text-white tracking-tight [text-wrap:balance]">
            مختارات صُمّمت لتناسب احتياجاتك
          </h2>
          <p className="text-xs sm:text-[13px] text-slate-400">
            <span>تشكيلة منتقاة بعناية</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>اسحب الشريط للتدوير أو اضغط على المنتج لاستعراضه</span>
          </p>
        </div>

        {/* Interactive Need-Based Filter Controls */}
        <div
          role="tablist"
          aria-label="تخصيص المنتجات المعروضة"
          className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10 overflow-x-auto no-scrollbar max-w-full shrink-0"
        >
          {FILTER_TABS.map((tab) => {
            const selected = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 min-h-[34px] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  selected
                    ? 'bg-[#0077ff] text-white shadow-[0_2px_12px_rgba(0,119,255,0.45)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* True 3D Sculptural Turntable Stage */}
      <div
        ref={stageRef}
        dir="ltr"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          setIsHovered(false);
          targetPitchRef.current = -6;
          endDrag();
        }}
        onPointerEnter={() => setIsHovered(true)}
        className="relative w-full h-[290px] sm:h-[340px] md:h-[372px] select-none touch-pan-y cursor-grab active:cursor-grabbing overflow-hidden"
        style={{ perspective: isCompact ? '880px' : '1180px' }}
      >
        {/* Subtle Overhead Studio Key Light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_55%_60%_at_50%_18%,rgba(56,189,248,0.14),rgba(14,165,233,0.03)_50%,transparent_78%)]"
        />

        {/* Soft Vignette Edges to Frame 3D Depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 z-30 bg-gradient-to-r from-[#06080d] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 z-30 bg-gradient-to-l from-[#06080d] to-transparent"
        />

        {/* Volumetric Turntable Floor Disc */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 h-24 sm:h-28 flex items-center justify-center"
          style={{ perspective: '900px' }}
        >
          <div
            ref={floorRingRef}
            className="absolute bottom-[-88px] sm:bottom-[-112px] left-1/2 rounded-full border border-sky-400/20 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12)_0%,rgba(15,23,42,0.22)_46%,transparent_72%)]"
            style={{
              width: `${Math.round(radius * 1.9)}px`,
              height: `${Math.round(radius * 1.9)}px`,
              transform: 'translate(-50%, 0) rotateX(78deg)',
              boxShadow: 'inset 0 0 60px rgba(56,189,248,0.08)',
            }}
          >
            {/* Concentric engraved turntable rings */}
            <div className="absolute inset-[14%] rounded-full border border-white/[0.08]" />
            <div className="absolute inset-[30%] rounded-full border border-dashed border-sky-400/18" />
          </div>

          {/* Grounded Center Pedestal Glow */}
          <div className="w-40 sm:w-56 h-8 sm:h-10 rounded-full bg-sky-500/18 blur-xl translate-y-4" />
        </div>

        {/* Rotating 3D Cylindrical Drum */}
        <div
          ref={drumRef}
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(-${Math.round(radius * 0.42)}px) rotateX(-6deg) rotateY(0deg)`,
          }}
        >
          {items.map((product, idx) => {
            const imgFailed = failedImages[product.id];
            const isPng = product.image?.toLowerCase().endsWith('.png');
            const baseDeg = idx * stepDeg;

            return (
              <div
                key={product.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-active={idx === 0 ? 'true' : 'false'}
                role="button"
                tabIndex={idx === activeIndex ? 0 : -1}
                aria-label={`${product.name} — ${formatIQD(product.price)}`}
                onClick={() => handleCardClick(product, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(product, idx);
                  }
                }}
                className="group absolute top-[45%] left-1/2 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 will-change-transform cursor-pointer"
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  transformStyle: 'preserve-3d',
                  transform: `translate(-50%, -50%) rotateY(${baseDeg}deg) translateZ(${radius}px)`,
                }}
              >
                {/* Physical 3D Slab Back Thickness Plate (smoked glass) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[#05070c]/65 border border-white/12 shadow-[inset_0_0_24px_rgba(56,189,248,0.06)]"
                  style={{ transform: 'translateZ(-8px)' }}
                />

                {/* Main Obsidian Display Pedestal Card */}
                <div
                  dir="rtl"
                  className="relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#131823] via-[#090c12] to-[#050608] border border-white/16 group-data-[active=true]:border-sky-400/55 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.22)] flex flex-col justify-between p-2.5 sm:p-3 transition-colors duration-200"
                >
                  {/* Internal Studio Halo */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(56,189,248,0.16),transparent_65%)]"
                  />

                  {/* Subtle Specular Diagonal Sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.08]"
                  />

                  {/* Cutout Product Visual */}
                  <div className="relative flex-1 min-h-0 w-full rounded-xl overflow-hidden bg-[#07080b] flex items-center justify-center">
                    {product.image && !imgFailed ? (
                      <img
                        src={resolveAssetUrl(product.image)}
                        alt={product.name}
                        draggable={false}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className={`relative z-10 w-full h-full pointer-events-none transition-transform duration-300 group-hover:scale-105 ${
                          isPng ? 'object-contain p-2' : 'object-cover'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center px-3 text-center text-xs font-semibold text-sky-200/80">
                        {product.name}
                      </div>
                    )}

                    {/* Radial edge feather to dissolve cutout borders into obsidian */}
                    {!isPng && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_50%_50%,transparent_55%,rgba(7,8,11,0.88)_100%)]"
                      />
                    )}
                  </div>

                  {/* Minimal Card Caption inside Pedestal */}
                  <div className="relative z-20 pt-2 text-right">
                    <p className="text-[11px] sm:text-xs font-bold text-white truncate leading-snug">
                      {product.name}
                    </p>
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] tabular-nums">
                      <span
                        dir={typeof product.price === 'number' ? 'ltr' : 'rtl'}
                        className="font-latin font-bold text-sky-400 whitespace-nowrap"
                      >
                        {formatIQD(product.price)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-slate-300 shrink-0">
                        <span>{product.rating.toFixed(1)}</span>
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Soft Mirrored Floor Shadow Reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 -bottom-6 h-5 rounded-full bg-gradient-to-b from-sky-400/20 to-transparent blur-md opacity-70"
                />
              </div>
            );
          })}
        </div>

        {/* Floating Left / Right Rotation Affordances */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            stepBy(-1);
          }}
          aria-label="المنتج التالي"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#090c14]/85 hover:bg-sky-500/20 border border-white/15 hover:border-sky-400/50 text-white flex items-center justify-center backdrop-blur-md transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            stepBy(1);
          }}
          aria-label="المنتج السابق"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#090c14]/85 hover:bg-sky-500/20 border border-white/15 hover:border-sky-400/50 text-white flex items-center justify-center backdrop-blur-md transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Auto-Rotate Play/Pause Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsAutoPlaying((prev) => !prev);
          }}
          aria-label={isAutoPlaying ? 'إيقاف الدوران التلقائي' : 'تشغيل الدوران التلقائي'}
          className="absolute bottom-2.5 left-3 sm:left-5 z-40 w-9 h-9 rounded-full bg-[#090c14]/80 hover:bg-white/10 border border-white/12 text-slate-200 flex items-center justify-center backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          {isAutoPlaying && !prefersReducedMotion ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5 translate-x-[1px]" />
          )}
        </button>
      </div>

      {/* Active Front Product Spotlight Bar */}
      {activeProduct && (
        <div className="relative z-20 border-t border-white/10 bg-[#06080d]/92 px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Active Product Details */}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-400">
              <span>{getCategoryLabel(activeProduct.category)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-slate-300">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                {activeProduct.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-slate-400">
                {activeIndex + 1} / {count}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-full sm:max-w-md">
                {activeProduct.name}
              </h3>
              <span
                dir={hasPrice ? 'ltr' : 'rtl'}
                className="font-latin text-sm sm:text-base font-extrabold text-sky-400 tabular-nums whitespace-nowrap"
              >
                {formatIQD(activeProduct.price)}
              </span>
            </div>
          </div>

          {/* Direct Purchase / View Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectProduct(activeProduct)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>التفاصيل</span>
            </button>

            {hasPrice ? (
              <button
                type="button"
                onClick={(e) => onAddToCart(activeProduct, e)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#0077ff] hover:bg-[#008cff] active:scale-95 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,119,255,0.4)] transition-all whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span>أضف للسلة</span>
              </button>
            ) : (
              <a
                href={INSTAGRAM_ORDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#0d2247] hover:bg-sky-500/25 border border-sky-400/40 text-xs sm:text-sm font-bold text-sky-300 transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>استفسر عن السعر</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Subtle Progress Dots */}
      <div
        role="tablist"
        aria-label="مؤشر الشريط ثلاثي الأبعاد"
        className="flex items-center justify-center gap-1.5 pb-3 pt-0.5 bg-[#06080d]/92"
      >
        {items.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`عرض ${item.name}`}
              onClick={() => goToIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                active
                  ? 'w-6 bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.65)]'
                  : 'w-1.5 bg-white/20 hover:bg-white/40'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
};
