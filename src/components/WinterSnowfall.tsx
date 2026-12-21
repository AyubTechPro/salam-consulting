'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Snowflake } from 'lucide-react';
import { usePathname } from '@/i18n/routing';
import { isWinterEditionActive } from '@/lib/winter';

const STORAGE_KEY = 'salam:winter-snow-enabled';
const FLAKE_COUNT = 28;
const EMPTY_SUBSCRIBE = () => () => {};

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  alpha: number;
  tint: 'ice' | 'frost';
}

function createFlakes(width: number, height: number): Flake[] {
  return Array.from({ length: FLAKE_COUNT }, (_, idx) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 1.5 + Math.random() * 2.4,
    speedY: 0.35 + Math.random() * 0.65,
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: 0.008 + Math.random() * 0.012,
    driftAmp: 0.25 + Math.random() * 0.45,
    alpha: 0.32 + Math.random() * 0.3,
    tint: idx % 3 === 0 ? 'ice' : 'frost',
  }));
}

function getInitialSnowPreference(): boolean {
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // Ignore storage access errors in private browsing
  }
  return !prefersReduced;
}

export default function WinterSnowfall() {
  const t = useTranslations('Winter');
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
  const initialPreference = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    getInitialSnowPreference,
    () => false
  );

  const [overrideEnabled, setOverrideEnabled] = useState<boolean | null>(null);

  const isAdmin = pathname.includes('/admin');
  const isActiveSeason = isClient && !isAdmin && isWinterEditionActive();
  const snowEnabled =
    overrideEnabled !== null ? overrideEnabled : initialPreference;

  useEffect(() => {
    if (!isActiveSeason || !snowEnabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const flakes = createFlakes(width, height);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.y += flake.speedY;
        flake.driftPhase += flake.driftSpeed;
        flake.x += Math.sin(flake.driftPhase) * flake.driftAmp;

        if (flake.y > height + 8) {
          flake.y = -8;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 8) {
          flake.x = -8;
        } else if (flake.x < -8) {
          flake.x = width + 8;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        // Subtle icy-cobalt & frost-slate translucency: visible on both paper and dark navy
        ctx.fillStyle =
          flake.tint === 'ice'
            ? `rgba(11, 72, 154, ${(flake.alpha * 0.42).toFixed(3)})`
            : `rgba(148, 179, 214, ${(flake.alpha * 0.72).toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [isActiveSeason, snowEnabled]);

  if (!isActiveSeason) {
    return null;
  }

  const handleToggle = () => {
    const next = !snowEnabled;
    setOverrideEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage write errors in private browsing
    }
  };

  return (
    <>
      {snowEnabled ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-40 print:hidden"
        />
      ) : null}

      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={snowEnabled}
        aria-label={snowEnabled ? t('snowPause') : t('snowResume')}
        title={snowEnabled ? t('snowPause') : t('snowResume')}
        className={`fixed bottom-5 right-5 z-40 w-10 h-10 rounded-full border flex items-center justify-center transition-colors shadow-[0_6px_20px_-4px_rgba(10,25,47,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2 print:hidden ${
          snowEnabled
            ? 'bg-white/95 border-[#C7DDF8] text-[#0B489A] hover:bg-[#EEF4FC]'
            : 'bg-white/90 border-[#E5E5E0] text-[#6B7280] hover:text-[#111827] hover:border-[#CFCFC7]'
        }`}
      >
        <Snowflake
          className={`w-4 h-4 ${snowEnabled ? 'opacity-100' : 'opacity-50'}`}
          aria-hidden="true"
        />
      </button>
    </>
  );
}
