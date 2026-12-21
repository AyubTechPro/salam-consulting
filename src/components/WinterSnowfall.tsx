'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Snowflake } from 'lucide-react';
import { usePathname } from '@/i18n/routing';
import { isWinterEditionActive } from '@/lib/winter';

const STORAGE_KEY = 'salam:winter-snow-enabled';
const EMPTY_SUBSCRIBE = () => () => {};

type FlakeKind = 'mote' | 'soft' | 'crystal';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
  kind: FlakeKind;
  tint: 'ice' | 'frost' | 'gold';
}

function createFlakes(width: number, height: number): Flake[] {
  const flakes: Flake[] = [];

  // Layer 1: 18 distant delicate frost motes
  for (let i = 0; i < 18; i++) {
    flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.1 + Math.random() * 1.3,
      speedY: 0.22 + Math.random() * 0.32,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.006 + Math.random() * 0.008,
      driftAmp: 0.16 + Math.random() * 0.24,
      rotation: 0,
      rotationSpeed: 0,
      alpha: 0.28 + Math.random() * 0.24,
      kind: 'mote',
      tint: i % 4 === 0 ? 'ice' : 'frost',
    });
  }

  // Layer 2: 12 soft mid-depth snowflakes
  for (let i = 0; i < 12; i++) {
    flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 2.2 + Math.random() * 1.8,
      speedY: 0.42 + Math.random() * 0.45,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.008 + Math.random() * 0.011,
      driftAmp: 0.28 + Math.random() * 0.36,
      rotation: 0,
      rotationSpeed: 0,
      alpha: 0.34 + Math.random() * 0.26,
      kind: 'soft',
      tint: i % 5 === 0 ? 'gold' : i % 2 === 0 ? 'ice' : 'frost',
    });
  }

  // Layer 3: 8 foreground 6-arm crystalline snowflakes
  for (let i = 0; i < 8; i++) {
    flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 4.5 + Math.random() * 3.2,
      speedY: 0.55 + Math.random() * 0.48,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.007 + Math.random() * 0.01,
      driftAmp: 0.35 + Math.random() * 0.42,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.004 + Math.random() * 0.008),
      alpha: 0.36 + Math.random() * 0.24,
      kind: 'crystal',
      tint: i % 4 === 0 ? 'gold' : 'ice',
    });
  }

  return flakes;
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  strokeStyle: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 0.9;
  ctx.lineCap = 'round';

  for (let arm = 0; arm < 6; arm++) {
    const angle = (arm * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Main arm
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * radius, sin * radius);
    ctx.stroke();

    // Subtle chevron branch at 62% of arm length
    const bx = cos * radius * 0.62;
    const by = sin * radius * 0.62;
    const branchLen = radius * 0.3;

    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle + 0.65) * branchLen,
      by + Math.sin(angle + 0.65) * branchLen
    );
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle - 0.65) * branchLen,
      by + Math.sin(angle - 0.65) * branchLen
    );
    ctx.stroke();
  }

  ctx.restore();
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
        flake.rotation += flake.rotationSpeed;

        if (flake.y > height + 12) {
          flake.y = -12;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 12) {
          flake.x = -12;
        } else if (flake.x < -12) {
          flake.x = width + 12;
        }

        if (flake.kind === 'crystal') {
          const color =
            flake.tint === 'gold'
              ? `rgba(212, 162, 62, ${(flake.alpha * 0.72).toFixed(3)})`
              : `rgba(11, 72, 154, ${(flake.alpha * 0.48).toFixed(3)})`;
          drawCrystal(ctx, flake.x, flake.y, flake.radius, flake.rotation, color);
          continue;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        if (flake.tint === 'gold') {
          ctx.fillStyle = `rgba(229, 185, 92, ${(flake.alpha * 0.65).toFixed(3)})`;
        } else if (flake.tint === 'ice') {
          ctx.fillStyle = `rgba(11, 72, 154, ${(flake.alpha * 0.36).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(148, 179, 214, ${(flake.alpha * 0.72).toFixed(3)})`;
        }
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
        className={`fixed bottom-5 right-5 z-40 h-10 px-3 rounded-full border flex items-center gap-1.5 transition-all shadow-[0_8px_24px_-6px_rgba(10,25,47,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2 print:hidden ${
          snowEnabled
            ? 'bg-[#0A192F]/95 border-[#E5B95C]/45 text-[#F3D999] hover:bg-[#0A192F]'
            : 'bg-white/92 border-[#E5E5E0] text-[#6B7280] hover:text-[#111827] hover:border-[#CFCFC7]'
        }`}
      >
        <Snowflake
          className={`w-3.5 h-3.5 shrink-0 ${snowEnabled ? 'opacity-100' : 'opacity-55'}`}
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] font-semibold tracking-wide tabular-nums">
          {t('snowToggleLabel')}
        </span>
      </button>
    </>
  );
}
