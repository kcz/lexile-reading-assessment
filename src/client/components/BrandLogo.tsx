export function BrandLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="L-Scale Logo"
    >
      <defs>
        <linearGradient id="lscaleBg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id="lscaleGold" x1="20" y1="14" x2="46" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Rounded Emblem Base */}
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#lscaleBg)" />
      <rect
        x="5.5"
        y="5.5"
        width="53"
        height="53"
        rx="14.5"
        stroke="#818CF8"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />

      {/* Calibration Scale Arc */}
      <path
        d="M17 28C17 19.7 23.7 13 32 13C40.3 13 47 19.7 47 28"
        stroke="#A5B4FC"
        strokeOpacity="0.45"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Active 75% Sweet-Spot Arc */}
      <path
        d="M27.5 13.7C35.8 11.8 44.3 16.9 46.5 25.2"
        stroke="url(#lscaleGold)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* Open Book Pages */}
      <path
        d="M15 33.5C20.5 31.2 26.5 31.8 32 35.2C37.5 31.8 43.5 31.2 49 33.5V48.5C43.5 46.2 37.5 46.8 32 50C26.5 46.8 20.5 46.2 15 48.5V33.5Z"
        fill="#FFFFFF"
      />
      <path d="M32 35.2V49.6" stroke="#312E81" strokeWidth="1.6" strokeLinecap="round" />

      {/* Crisp "L" Indicator Needle / Monogram */}
      <path
        d="M27.5 21V31.5H36.5"
        stroke="url(#lscaleGold)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="43.5" cy="19.5" r="2.6" fill="#FCD34D" />
    </svg>
  );
}
