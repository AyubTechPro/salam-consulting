'use client';

import { useSyncExternalStore } from 'react';
import { isWinterEditionActive } from '@/lib/winter';

const EMPTY_SUBSCRIBE = () => () => {};

export function useIsWinterClient(): boolean {
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  return isClient && isWinterEditionActive();
}

export function EditorialSantaHat() {
  return (
    <svg
      viewBox="0 0 44 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="pointer-events-none select-none absolute -top-[10px] -left-[6px] sm:-top-[12px] sm:-left-[7px] w-[24px] h-[19px] sm:w-[30px] sm:h-[23px] -rotate-[15deg] drop-shadow-[0_2px_3px_rgba(10,25,47,0.22)]"
    >
      <defs>
        <linearGradient id="salamHatVelvet" x1="7" y1="6" x2="35" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="58%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <linearGradient id="salamHatHighlight" x1="10" y1="7" x2="26" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCA5A5" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="salamHatBrim" x1="5" y1="20" x2="31" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
      </defs>

      {/* Main velvet crown & graceful draped tail */}
      <path
        d="M7.5 22.5C9.5 11.2 18.2 5.2 28.4 7.8C32.6 8.9 36.2 12.2 37.8 15.8C33.8 15.1 30.8 15.6 28.5 17.5C27.2 14.8 24.4 13.5 21.1 14C17.2 14.6 14.3 18 13.3 22.5H7.5Z"
        fill="url(#salamHatVelvet)"
      />

      {/* Soft satin fold highlight */}
      <path
        d="M9.6 21.2C11.6 12.4 18.6 7.4 26.8 8.4C22.4 9.5 16.9 13.4 14.6 21.2H9.6Z"
        fill="url(#salamHatHighlight)"
      />

      {/* Champagne-gold piping accent along brim top */}
      <path
        d="M6.8 21.1C12.8 19.6 21.6 19.6 29.4 21.1"
        stroke="#E5B95C"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Layered snow-white fur cuff */}
      <rect
        x="4.5"
        y="20.6"
        width="26.5"
        height="6.4"
        rx="3.2"
        fill="url(#salamHatBrim)"
        stroke="#E2E8F0"
        strokeWidth="1"
      />
      <circle cx="9.2" cy="23.8" r="1.1" fill="#E2E8F0" opacity="0.65" />
      <circle cx="17.8" cy="23.4" r="1.2" fill="#E2E8F0" opacity="0.55" />
      <circle cx="25.5" cy="24.1" r="1.1" fill="#E2E8F0" opacity="0.65" />

      {/* Plush pom-pom with subtle rim light */}
      <circle
        cx="38.2"
        cy="16.2"
        r="3.6"
        fill="url(#salamHatBrim)"
        stroke="#E2E8F0"
        strokeWidth="0.95"
      />
      <circle cx="37.2" cy="15.1" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

export function WinterStarMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2L13.7 9.1L20.5 7L15.4 12L20.5 17L13.7 14.9L12 22L10.3 14.9L3.5 17L8.6 12L3.5 7L10.3 9.1L12 2Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12" r="2" fill="#FFFFFF" opacity="0.85" />
    </svg>
  );
}

export function WinterBannerGarland() {
  return (
    <>
      {/* Subtle frost-gold ambient illumination inside top navy ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_140%_at_18%_0%,rgba(229,185,92,0.16),transparent_65%),radial-gradient(50%_140%_at_84%_100%,rgba(147,197,253,0.14),transparent_65%)]"
      />

      {/* Left crystalline watermark */}
      <svg
        viewBox="0 0 120 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute left-3 top-1/2 -translate-y-1/2 w-[108px] h-[38px] opacity-35"
      >
        <g stroke="#F3D999" strokeWidth="0.9" strokeLinecap="round">
          <path d="M22 9V33M10 21H34M13.5 12.5L30.5 29.5M30.5 12.5L13.5 29.5" />
          <path d="M22 12L19.5 14.5M22 12L24.5 14.5M22 30L19.5 27.5M22 30L24.5 27.5" />
        </g>
        <circle cx="56" cy="14" r="1.4" fill="#F3D999" />
        <circle cx="76" cy="27" r="1.1" fill="#BFDBFE" />
        <circle cx="98" cy="17" r="1.2" fill="#F3D999" opacity="0.7" />
      </svg>

      {/* Right crystalline watermark */}
      <svg
        viewBox="0 0 120 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-10 top-1/2 -translate-y-1/2 w-[108px] h-[38px] opacity-35"
      >
        <g stroke="#BFDBFE" strokeWidth="0.9" strokeLinecap="round">
          <path d="M96 9V33M84 21H108M87.5 12.5L104.5 29.5M104.5 12.5L87.5 29.5" />
          <path d="M96 12L93.5 14.5M96 12L98.5 14.5M96 30L93.5 27.5M96 30L98.5 27.5" />
        </g>
        <circle cx="64" cy="26" r="1.4" fill="#F3D999" />
        <circle cx="44" cy="14" r="1.1" fill="#BFDBFE" />
        <circle cx="22" cy="24" r="1.2" fill="#F3D999" opacity="0.7" />
      </svg>

      {/* Hairline champagne-gold bottom sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E5B95C]/65 to-transparent"
      />
    </>
  );
}

export function WinterCtaBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden print:hidden"
    >
      {/* Subtle architectural frost & champagne moonlight glow */}
      <div className="absolute inset-0 bg-[radial-gradient(45%_90%_at_90%_12%,rgba(229,185,92,0.14),transparent_65%),radial-gradient(40%_80%_at_8%_95%,rgba(147,197,253,0.10),transparent_65%)]" />

      {/* Top champagne-gold hairline */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5B95C]/55 to-transparent" />

      {/* Right-corner geometric snowflake filigree */}
      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -top-12 -right-12 w-60 h-60 sm:w-72 sm:h-72 opacity-[0.16]"
      >
        <g stroke="#F3D999" strokeWidth="1.1" strokeLinecap="round">
          <path d="M120 20V220M20 120H220M49.3 49.3L190.7 190.7M190.7 49.3L49.3 190.7" />
          <path d="M120 46L102 64M120 46L138 64M120 194L102 176M120 194L138 176" />
          <path d="M46 120L64 102M46 120L64 138M194 120L176 102M194 120L176 138" />
          <circle cx="120" cy="120" r="28" strokeDasharray="3 5" />
          <circle cx="120" cy="120" r="64" strokeOpacity="0.45" />
        </g>
      </svg>

      {/* Left-bottom subtle winter star cluster */}
      <svg
        viewBox="0 0 180 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hidden sm:block absolute bottom-3 left-6 w-40 h-28 opacity-25"
      >
        <g stroke="#BFDBFE" strokeWidth="1" strokeLinecap="round">
          <path d="M32 62V94M16 78H48M20.7 66.7L43.3 89.3M43.3 66.7L20.7 89.3" />
        </g>
        <circle cx="76" cy="88" r="1.8" fill="#F3D999" />
        <circle cx="108" cy="64" r="1.4" fill="#BFDBFE" />
        <circle cx="142" cy="96" r="1.6" fill="#F3D999" opacity="0.8" />
      </svg>
    </div>
  );
}
