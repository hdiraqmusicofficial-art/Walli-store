import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { WallpaperItem, WallpaperProceduralVariant } from '../types';
import { resolveAssetUrl } from '../data/storeData';

const ProceduralWallpaperSvg: React.FC<{ variant: WallpaperProceduralVariant }> = ({ variant }) => {
  switch (variant) {
    case 'deep_eclipse':
      return (
        <svg viewBox="0 0 360 640" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="ecGlow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.95" />
              <stop offset="18%" stopColor="#0ea5e9" stopOpacity="0.6" />
              <stop offset="48%" stopColor="#1e3a8a" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#020308" stopOpacity="1" />
            </radialGradient>
            <radialGradient id="ecRing" cx="50%" cy="46%" r="24%">
              <stop offset="72%" stopColor="#020308" />
              <stop offset="95%" stopColor="#38bdf8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#020308" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="640" fill="#020308" />
          <rect width="360" height="640" fill="url(#ecGlow)" />
          {[
            [42, 86, 1.3], [98, 120, 0.9], [290, 92, 1.4], [322, 180, 1.1],
            [68, 224, 0.8], [260, 480, 1.2], [54, 520, 1.1], [312, 560, 0.9],
            [184, 72, 0.9], [140, 560, 1.3], [220, 152, 0.8], [30, 390, 1],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#e0f2fe" opacity={0.45 + (i % 4) * 0.12} />
          ))}
          <circle cx="180" cy="294" r="96" fill="url(#ecRing)" />
          <circle cx="180" cy="294" r="76" fill="#020308" />
          <path d="M98 294 A82 82 0 0 1 262 294" stroke="#7dd3fc" strokeWidth="1.8" opacity="0.85" fill="none" />
        </svg>
      );

    case 'lunar_horizon':
      return (
        <svg viewBox="0 0 360 640" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="lhArc" cx="50%" cy="76%" r="60%">
              <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.48" />
              <stop offset="35%" stopColor="#1d4ed8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#010205" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="640" fill="#010205" />
          <rect width="360" height="640" fill="url(#lhArc)" />
          {[
            [45, 70, 1], [128, 108, 1.2], [244, 62, 0.9], [312, 134, 1.3],
            [86, 184, 0.8], [218, 198, 1.1], [304, 240, 0.8], [52, 290, 1],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#cbd5e1" opacity={0.4 + (i % 3) * 0.2} />
          ))}
          <circle cx="180" cy="790" r="380" fill="#02040a" stroke="#7dd3fc" strokeWidth="2.2" strokeOpacity="0.82" />
          <circle cx="180" cy="790" r="384" fill="none" stroke="#38bdf8" strokeWidth="6" strokeOpacity="0.18" />
        </svg>
      );

    case 'midnight_speedlines':
      return (
        <svg viewBox="0 0 360 640" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="msBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#03050a" />
              <stop offset="58%" stopColor="#071326" />
              <stop offset="100%" stopColor="#020408" />
            </linearGradient>
            <linearGradient id="msLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="360" height="640" fill="url(#msBg)" />
          <path d="M-20 430 L180 340 L380 430" stroke="#38bdf8" strokeWidth="1.2" opacity="0.3" fill="none" />
          <path d="M-40 490 L180 355 L400 490" stroke="#7dd3fc" strokeWidth="1.8" opacity="0.45" fill="none" />
          <path d="M-60 560 L180 375 L420 560" stroke="#e2e8f0" strokeWidth="2.2" opacity="0.5" fill="none" />
          <rect x="20" y="330" width="130" height="2" rx="1" fill="url(#msLine)" />
          <rect x="210" y="330" width="130" height="2" rx="1" fill="url(#msLine)" />
          <circle cx="110" cy="331" r="14" fill="#38bdf8" opacity="0.22" />
          <circle cx="250" cy="331" r="14" fill="#38bdf8" opacity="0.22" />
        </svg>
      );

    case 'carbon_grid_waves':
      return (
        <svg viewBox="0 0 360 640" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="cgBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#04060b" />
              <stop offset="50%" stopColor="#0b1320" />
              <stop offset="100%" stopColor="#03050a" />
            </linearGradient>
          </defs>
          <rect width="360" height="640" fill="url(#cgBg)" />
          {Array.from({ length: 18 }).map((_, idx) => {
            const y = 70 + idx * 30;
            const c1 = 100 + Math.sin(idx * 0.55) * 65;
            const c2 = 260 - Math.cos(idx * 0.45) * 55;
            return (
              <path
                key={idx}
                d={`M -20 ${y} C ${c1} ${y - 44}, ${c2} ${y + 44}, 380 ${y - 12}`}
                fill="none"
                stroke={idx % 4 === 0 ? '#38bdf8' : '#64748b'}
                strokeWidth={idx % 4 === 0 ? '1.6' : '0.9'}
                opacity={idx % 4 === 0 ? 0.58 : 0.24}
              />
            );
          })}
        </svg>
      );

    case 'obsidian_skyline':
      return (
        <svg viewBox="0 0 360 640" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="osSky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#03060f" />
              <stop offset="65%" stopColor="#0d1b31" />
              <stop offset="100%" stopColor="#020307" />
            </linearGradient>
          </defs>
          <rect width="360" height="640" fill="url(#osSky)" />
          {[
            [18, 350, 48, 290, '#09111d'],
            [64, 280, 56, 360, '#0c1627'],
            [116, 220, 62, 420, '#070e19'],
            [174, 260, 54, 380, '#0b1424'],
            [226, 190, 68, 450, '#060c16'],
            [292, 310, 54, 330, '#0a1220'],
          ].map(([x, y, w, h, fill], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={fill as string} stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="0.8" />
              <rect x={(x as number) + 8} y={(y as number) + 22} width="3" height="3" fill="#7dd3fc" opacity="0.6" />
              <rect x={(x as number) + 22} y={(y as number) + 46} width="3" height="3" fill="#e0f2fe" opacity="0.45" />
              <rect x={(x as number) + 14} y={(y as number) + 84} width="3" height="3" fill="#38bdf8" opacity="0.5" />
            </g>
          ))}
        </svg>
      );

    case 'pure_oled_dune':
      return (
        <svg viewBox="0 0 360 640" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="pd1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#020306" />
            </linearGradient>
            <linearGradient id="pd2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#010204" />
            </linearGradient>
          </defs>
          <rect width="360" height="640" fill="#020306" />
          <path d="M0 320 Q120 250 220 330 T360 290 L360 640 L0 640 Z" fill="url(#pd1)" stroke="#94a3b8" strokeOpacity="0.28" strokeWidth="1.2" />
          <path d="M0 420 Q110 365 210 435 T360 390 L360 640 L0 640 Z" fill="url(#pd2)" stroke="#7dd3fc" strokeOpacity="0.32" strokeWidth="1.3" />
          <path d="M0 515 Q160 465 360 540 L360 640 L0 640 Z" fill="#020408" stroke="#38bdf8" strokeOpacity="0.2" strokeWidth="1" />
        </svg>
      );
  }
};

interface WallpaperMediaProps {
  wallpaper: WallpaperItem;
  className?: string;
}

export const WallpaperMedia: React.FC<WallpaperMediaProps> = ({ wallpaper, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (wallpaper.image && !imgFailed) {
    return (
      <img
        src={resolveAssetUrl(wallpaper.image)}
        alt={wallpaper.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (wallpaper.proceduralVariant) {
    return (
      <div className={`w-full h-full ${className}`}>
        <ProceduralWallpaperSvg variant={wallpaper.proceduralVariant} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#0d111b] to-[#050608] text-slate-400 ${className}`}
    >
      <ImageIcon className="w-8 h-8 text-sky-400/70" />
      <span className="text-xs font-semibold text-center px-3">{wallpaper.title}</span>
    </div>
  );
};

/**
 * Downloads either the real JPG wallpaper asset or renders a crisp 1080x1920 PNG
 * for procedural OLED wallpapers directly in the browser.
 */
export async function downloadWallpaper(wallpaper: WallpaperItem): Promise<boolean> {
  try {
    const fileSlug = wallpaper.id.replace(/[^a-z0-9-_]/gi, '_');

    if (wallpaper.image) {
      const url = resolveAssetUrl(wallpaper.image);
      const response = await fetch(url);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `${fileSlug}.jpg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      return true;
    }

    // Procedural OLED canvas render at full 1080x1920 HD portrait resolution
    const width = 1080;
    const height = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const [c0, c1, c2] = wallpaper.palette;
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, c0 || '#020308');
    bg.addColorStop(0.55, c1 || '#0b1528');
    bg.addColorStop(1, '#020306');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.45, width * 0.72);
    glow.addColorStop(0, `${c2 || '#38bdf8'}55`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Subtle geometric crest matching the wallpaper category
    ctx.strokeStyle = `${c2 || '#7dd3fc'}66`;
    ctx.lineWidth = 3;
    if (wallpaper.proceduralVariant === 'deep_eclipse' || wallpaper.proceduralVariant === 'lunar_horizon') {
      ctx.beginPath();
      ctx.arc(width * 0.5, wallpaper.proceduralVariant === 'deep_eclipse' ? height * 0.46 : height * 1.15, wallpaper.proceduralVariant === 'deep_eclipse' ? 230 : 980, 0, Math.PI * 2);
      ctx.fillStyle = '#020306';
      ctx.fill();
      ctx.stroke();
    } else {
      for (let i = 0; i < 14; i++) {
        const y = 260 + i * 110;
        ctx.beginPath();
        ctx.moveTo(-40, y);
        ctx.bezierCurveTo(width * 0.35, y - 140, width * 0.65, y + 140, width + 40, y - 40);
        ctx.strokeStyle = i % 3 === 0 ? `${c2 || '#38bdf8'}88` : 'rgba(148,163,184,0.22)';
        ctx.lineWidth = i % 3 === 0 ? 4 : 2;
        ctx.stroke();
      }
    }

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return false;
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = `${fileSlug}_1080x1920.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
    return true;
  } catch {
    return false;
  }
}
