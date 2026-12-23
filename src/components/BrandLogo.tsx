import React from 'react';

interface BrandLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ onClick, size = 'md' }) => {
  const isSmall = size === 'sm';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl px-2 py-0.5 transition-transform active:scale-[0.98]"
      aria-label="Wall-i Store الرئيسية"
    >
      <div className="relative flex items-center justify-center" dir="ltr">
        <svg
          viewBox="0 0 240 62"
          className={isSmall ? 'h-9 w-auto' : 'h-11 sm:h-12 w-auto'}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="walliSwoosh" x1="20" y1="50" x2="225" y2="10" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.2" />
              <stop offset="45%" stopColor="#0ea5e9" />
              <stop offset="85%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.85" />
            </linearGradient>
            <filter id="blueGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Electric Blue Orbit Swoosh */}
          <path
            d="M28 45 C78 55, 198 44, 214 21 C222 10, 198 6, 174 11"
            stroke="url(#walliSwoosh)"
            strokeWidth="4.5"
            strokeLinecap="round"
            filter="url(#blueGlow)"
          />
          <path
            d="M170 29 C194 25, 208 18, 211 13"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* WALL-i Wordmark */}
          <text
            x="16"
            y="36"
            fill="#FFFFFF"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontStyle="italic"
            fontSize="31"
            letterSpacing="-0.5"
          >
            WALL-i
          </text>

          {/* Speed lines behind flying cart */}
          <line x1="128" y1="11" x2="145" y2="11" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="122" y1="17" x2="142" y2="17" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <line x1="129" y1="23" x2="143" y2="23" stroke="#93c5fd" strokeWidth="1.8" strokeLinecap="round" />

          {/* Tilted Shopping Cart Icon */}
          <g transform="translate(143, 6) rotate(-6)">
            <path
              d="M2 3 H8 L12 19 H29 L33 7 H10"
              stroke="#FFFFFF"
              strokeWidth="2.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="13" y1="11" x2="31" y2="11" stroke="#e0f2fe" strokeWidth="1.6" />
            <line x1="14" y1="15" x2="30" y2="15" stroke="#e0f2fe" strokeWidth="1.6" />
            <line x1="18" y1="7" x2="19" y2="19" stroke="#e0f2fe" strokeWidth="1.5" />
            <line x1="25" y1="7" x2="24" y2="19" stroke="#e0f2fe" strokeWidth="1.5" />
            <circle cx="14" cy="24" r="2.2" fill="#FFFFFF" />
            <circle cx="27" cy="24" r="2.2" fill="#FFFFFF" />
          </g>

          {/* Store italic subtitle */}
          <text
            x="118"
            y="53"
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily="Outfit, sans-serif"
            fontWeight="700"
            fontStyle="italic"
            fontSize="17"
            letterSpacing="0.4"
          >
            Store
          </text>
        </svg>
      </div>
      <span
        dir="ltr"
        className="font-latin -mt-1 text-[9px] sm:text-[10px] italic tracking-wider text-sky-200/80 whitespace-nowrap"
      >
        Everything You Need
      </span>
    </button>
  );
};
