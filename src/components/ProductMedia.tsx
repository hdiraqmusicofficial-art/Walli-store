import React, { useState } from 'react';
import { Product, SvgIllustrationType } from '../types';
import { resolveAssetUrl } from '../data/storeData';

interface ProductMediaProps {
  product: Product;
  className?: string;
}

const ProductSvgIllustration: React.FC<{ type: SvgIllustrationType }> = ({ type }) => {
  switch (type) {
    case 'controller':
      return (
        <svg viewBox="0 0 160 160" className="w-4/5 h-4/5 drop-shadow-[0_10px_22px_rgba(14,165,233,0.3)]" fill="none">
          <defs>
            <linearGradient id="ctrlBody" x1="20" y1="40" x2="140" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <path
            d="M36 52 C26 52, 18 76, 16 105 C14 124, 24 132, 34 126 L52 104 H108 L126 126 C136 132, 146 124, 144 105 C142 76, 134 52, 124 52 C110 52, 104 58, 80 58 C56 58, 50 52, 36 52 Z"
            fill="url(#ctrlBody)"
          />
          <rect x="56" y="57" width="48" height="28" rx="6" fill="#0f172a" />
          <path d="M56 59 L60 85 M104 59 L100 85" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="58" cy="95" r="10" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <circle cx="102" cy="95" r="10" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <path d="M36 72 H48 M42 66 V78" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="118" cy="68" r="2.6" fill="#38bdf8" />
          <circle cx="125" cy="75" r="2.6" fill="#ef4444" />
          <circle cx="118" cy="82" r="2.6" fill="#3b82f6" />
          <circle cx="111" cy="75" r="2.6" fill="#ec4899" />
        </svg>
      );
    case 'power_bank':
      return (
        <svg viewBox="0 0 160 160" className="w-4/5 h-4/5 drop-shadow-[0_10px_22px_rgba(14,165,233,0.3)]" fill="none">
          <rect x="44" y="24" width="72" height="112" rx="14" fill="#0f172a" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="2" />
          <rect x="50" y="30" width="60" height="100" rx="10" fill="#172554" fillOpacity="0.55" />
          <circle cx="80" cy="72" r="20" stroke="#38bdf8" strokeWidth="3.5" />
          <path d="M80 95 V107" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M83 62 L73 74 H81 L77 84 L88 71 H80 L83 62 Z" fill="#38bdf8" />
          <circle cx="66" cy="122" r="2" fill="#38bdf8" />
          <circle cx="75" cy="122" r="2" fill="#38bdf8" />
          <circle cx="84" cy="122" r="2" fill="#38bdf8" />
          <circle cx="93" cy="122" r="2" fill="#334155" />
        </svg>
      );
    case 'coffee_maker':
      return (
        <svg viewBox="0 0 160 160" className="w-4/5 h-4/5 drop-shadow-[0_10px_22px_rgba(14,165,233,0.28)]" fill="none">
          <rect x="34" y="26" width="92" height="22" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <rect x="42" y="48" width="76" height="72" fill="#0f172a" />
          <rect x="30" y="120" width="100" height="16" rx="5" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <rect x="56" y="32" width="48" height="10" rx="3" fill="#020617" />
          <circle cx="66" cy="37" r="2" fill="#38bdf8" />
          <circle cx="76" cy="37" r="2" fill="#38bdf8" />
          <circle cx="86" cy="37" r="2" fill="#64748b" />
          <rect x="66" y="48" width="28" height="14" rx="2" fill="#475569" />
          <path d="M94 55 H122" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <path d="M62 84 H94 L90 116 H66 L62 84 Z" fill="#e2e8f0" />
          <path d="M94 90 C102 90, 102 106, 92 106" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M74 64 V80 M84 64 V80" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'air_fryer':
      return (
        <svg viewBox="0 0 160 160" className="w-4/5 h-4/5 drop-shadow-[0_10px_22px_rgba(14,165,233,0.28)]" fill="none">
          <path d="M44 34 C44 26, 52 22, 80 22 C108 22, 116 26, 116 34 L120 124 C120 132, 110 138, 80 138 C50 138, 40 132, 40 124 L44 34 Z" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <ellipse cx="80" cy="48" rx="28" ry="12" fill="#020617" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="1.5" />
          <text x="80" y="52" textAnchor="middle" fill="#38bdf8" fontFamily="Outfit, sans-serif" fontWeight="700" fontSize="11">185°C</text>
          <path d="M46 84 H114 L112 124 C112 128, 100 132, 80 132 C60 132, 48 128, 48 124 L46 84 Z" fill="#1e293b" />
          <rect x="74" y="92" width="12" height="30" rx="6" fill="#94a3b8" />
          <circle cx="80" cy="96" r="3" fill="#38bdf8" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 160 160" className="w-4/5 h-4/5 drop-shadow-[0_10px_22px_rgba(14,165,233,0.3)]" fill="none">
          <rect x="16" y="50" width="128" height="62" rx="10" fill="#0f172a" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="2" />
          <rect x="24" y="58" width="112" height="46" rx="4" fill="#020617" />
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4, 5, 6, 7].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={28 + col * 13}
                y={62 + row * 10}
                width={row === 3 && col === 3 ? 24 : 10}
                height="7"
                rx="1.5"
                fill={col % 3 === 0 ? '#0284c7' : '#1e293b'}
                stroke="#38bdf8"
                strokeOpacity="0.45"
                strokeWidth="0.7"
              />
            ))
          )}
        </svg>
      );
  }
};

export const ProductMedia: React.FC<ProductMediaProps> = ({ product, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.image && !imgFailed) {
    const isPngCutout = product.image.toLowerCase().endsWith('.png');
    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-gradient-to-b from-[#0d0f14] via-[#08090d] to-[#050608] ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.12),transparent_68%)]"
        />
        <img
          src={resolveAssetUrl(product.image)}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`relative z-10 w-full h-full transition-transform duration-300 group-hover:scale-105 ${
            isPngCutout
              ? 'object-contain p-2.5 drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]'
              : 'object-cover'
          }`}
        />
        {!isPngCutout && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_50%_50%,transparent_54%,rgba(7,8,11,0.82)_100%)]"
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#0d0f14] via-[#08090d] to-[#050608] ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.14),transparent_70%)]" />
      {product.svgType ? (
        <ProductSvgIllustration type={product.svgType} />
      ) : (
        <span className="text-xs font-medium text-sky-200/80 px-2 text-center">{product.name}</span>
      )}
    </div>
  );
};
