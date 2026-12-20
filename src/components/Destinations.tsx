'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { ArrowDownRight } from 'lucide-react';
import { resolveAssetUrl } from '@/lib/url';

const DEFAULT_FALLBACK_IMAGE = '/destinations/korea.webp';

export const FALLBACK_DESTINATIONS = [
  { id: 'korea', image: '/destinations/korea.webp' },
  { id: 'turkiye', image: '/destinations/turkiye.webp' },
  { id: 'malaysia', image: '/destinations/malaysia.webp' },
  { id: 'china', image: '/destinations/china.webp' },
  { id: 'azerbaijan', image: '/destinations/azerbaijan.webp' },
  { id: 'uzbekistan', image: '/destinations/uzbekistan.webp' },
] as const;

export type DynamicDestination = {
  id: string;
  name: string;
  description?: string | null;
  image_url?: string | null;
};

export default function Destinations({
  destinations = [],
}: {
  destinations?: DynamicDestination[];
}) {
  const t = useTranslations('Destinations');

  const items =
    destinations.length > 0
      ? destinations.map((dest) => ({
          id: dest.id,
          name: dest.name,
          description: dest.description || '',
          image: resolveAssetUrl(dest.image_url, DEFAULT_FALLBACK_IMAGE),
        }))
      : FALLBACK_DESTINATIONS.map((dest) => ({
          id: dest.id,
          name: t(dest.id),
          description: t(`${dest.id}Desc`),
          image: dest.image,
        }));

  const handleSelectForPathfinder = (corridorName: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('salam:pathfinder-select', {
          detail: { corridor: corridorName },
        })
      );
      const target = document.getElementById('pathfinder');
      target?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="destinations"
      className="pt-28 pb-16 md:pt-36 md:pb-24 bg-[#FBFBF9] border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 md:mb-16">
          <h1 className="font-editorial text-[2.25rem] sm:text-[3rem] lg:text-[3.5rem] font-semibold leading-[1.1] tracking-[-0.02em] text-[#111827] text-balance">
            {t('title')}
          </h1>
          <p className="mt-4 text-lg text-[#4B5563] leading-relaxed max-w-[60ch]">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-[320px] sm:auto-rows-[360px]">
          {items.map((dest, index) => {
            const isFeatured = index === 0 || index === 3;
            return (
              <article
                key={dest.id}
                className={`group relative rounded-2xl overflow-hidden bg-[#0A192F] border border-[#E5E5E0] ${
                  isFeatured ? 'md:col-span-2' : ''
                }`}
              >
                <Image
                  src={dest.image}
                  alt={dest.name}
                  fill
                  priority={index < 2}
                  sizes={
                    isFeatured
                      ? '(max-width: 768px) 96vw, (max-width: 1200px) 66vw, 820px'
                      : '(max-width: 768px) 96vw, (max-width: 1200px) 46vw, 410px'
                  }
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />

                {/* Permanent WCAG AA scrim so copy is always legible on touchscreens */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/90 via-[#0A192F]/45 to-transparent" />

                <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-7">
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-white tracking-[-0.015em]">
                    {dest.name}
                  </h2>

                  {dest.description ? (
                    <p className="mt-2 text-sm sm:text-[15px] text-white/90 leading-relaxed max-w-[48ch] line-clamp-3">
                      {dest.description}
                    </p>
                  ) : null}

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => handleSelectForPathfinder(dest.name)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white bg-white/15 hover:bg-white hover:text-[#0A192F] border border-white/25 px-3.5 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>{t('planWithPathfinder')}</span>
                      <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
