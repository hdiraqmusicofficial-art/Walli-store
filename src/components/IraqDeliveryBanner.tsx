import React from 'react';

interface IraqDeliveryBannerProps {
  onClick?: () => void;
}

export const IraqDeliveryBanner: React.FC<IraqDeliveryBannerProps> = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative w-full overflow-hidden rounded-2xl border border-sky-300/35 bg-gradient-to-r from-[#0088ff] via-[#0066ff] to-[#0044bb] px-4 sm:px-8 py-3.5 sm:py-5 shadow-[0_8px_30px_rgba(0,119,255,0.35)] transition-all duration-200 hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
    >
      {/* Subtle Light Streak Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(56,189,248,0.35),transparent_55%)]"
      />

      <div dir="ltr" className="relative flex items-center justify-between gap-3 sm:gap-6">
        {/* Left: Speed-lined Delivery Truck SVG (matches screenshot left side) */}
        <div className="shrink-0 flex items-center">
          <svg
            viewBox="0 0 112 56"
            className="w-20 sm:w-28 h-auto drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover:translate-x-1"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Speed streaks */}
            <line x1="2" y1="15" x2="28" y2="15" stroke="#BAE6FD" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="8" y1="24" x2="28" y2="24" stroke="#E0F2FE" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="4" y1="33" x2="28" y2="33" stroke="#BAE6FD" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="14" y1="41" x2="30" y2="41" stroke="#7DD3FC" strokeWidth="2.4" strokeLinecap="round" />

            {/* Cargo Box */}
            <rect x="32" y="11" width="44" height="29" rx="4" fill="#FFFFFF" />
            {/* Cabin */}
            <path
              d="M78 18 H92 C95 18, 98 20, 100 24 L104 31 C105 33, 105 40, 105 40 H78 V18 Z"
              fill="#FFFFFF"
            />
            <path d="M82 22 H92 L98 30 H82 V22 Z" fill="#0284C7" />

            {/* Chassis & Wheels */}
            <rect x="30" y="38" width="76" height="4" rx="2" fill="#E0F2FE" />
            <circle cx="46" cy="44" r="6.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="91" cy="44" r="6.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />
          </svg>
        </div>

        {/* Center: Arabic Headline */}
        <div dir="rtl" className="flex flex-col items-center text-center">
          <span className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
            توصيل سريع
          </span>
          <span className="text-sm sm:text-lg font-bold text-sky-100 leading-snug">
            لكل العراق
          </span>
        </div>

        {/* Right: Wavy Iraqi Flag SVG */}
        <div className="shrink-0 flex items-center">
          <svg
            viewBox="0 0 88 60"
            className="w-14 sm:w-20 h-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <clipPath id="iraqFlagWave">
                <path d="M6 10 C26 2, 58 18, 82 8 V48 C58 58, 26 42, 6 50 Z" />
              </clipPath>
            </defs>
            <g clipPath="url(#iraqFlagWave)">
              <rect x="0" y="0" width="88" height="22" fill="#CE1126" />
              <rect x="0" y="21" width="88" height="19" fill="#FFFFFF" />
              <rect x="0" y="39" width="88" height="24" fill="#0A0A0A" />
              <text
                x="44"
                y="34"
                textAnchor="middle"
                fill="#007A3D"
                fontFamily="Cairo, sans-serif"
                fontWeight="800"
                fontSize="11"
              >
                الله أكبر
              </text>
            </g>
            {/* Subtle cloth highlight */}
            <path
              d="M6 10 C26 2, 58 18, 82 8 V48 C58 58, 26 42, 6 50 Z"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      </div>
    </button>
  );
};
