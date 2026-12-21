'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { isConfiguredImageUrl, isSafeHttpUrl } from '@/lib/url';

type FallbackPartner = {
  id: string;
  src: string;
  labelKey:
    | 'fallbackPartner1'
    | 'fallbackPartner2'
    | 'fallbackPartner3'
    | 'fallbackPartner4'
    | 'fallbackPartner5';
  imageClassName: string;
  darkBadgeClassName?: string;
};

const FALLBACK_LOGOS: readonly FallbackPartner[] = [
  {
    id: 'fallback-1',
    src: '/partner-logos/partner-01.webp',
    labelKey: 'fallbackPartner1',
    imageClassName: 'object-contain scale-[1.42]',
  },
  {
    id: 'fallback-2',
    src: '/partner-logos/partner-02.webp',
    labelKey: 'fallbackPartner2',
    imageClassName: 'object-contain p-1',
  },
  {
    id: 'fallback-3',
    src: '/partner-logos/partner-03.webp',
    labelKey: 'fallbackPartner3',
    imageClassName: 'object-contain p-0.5 scale-[1.06]',
  },
  {
    id: 'fallback-4',
    src: '/partner-logos/partner-04.webp',
    labelKey: 'fallbackPartner4',
    imageClassName: 'object-contain p-1.5',
    darkBadgeClassName:
      'bg-[#260C10] border border-[#0A192F]/15 rounded-xl w-[132px] h-[76px] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
  },
  {
    id: 'fallback-5',
    src: '/partner-logos/partner-05.webp',
    labelKey: 'fallbackPartner5',
    imageClassName: 'object-contain p-0.5',
  },
] as const;

export type DynamicPartner = {
  id: string;
  name: string;
  logo_url?: string | null;
  website_url?: string | null;
};

interface ResolvedPartnerTile {
  id: string;
  name: string;
  logoSrc: string | null;
  websiteUrl: string | null;
  imageClassName: string;
  darkBadgeClassName?: string;
}

function normalizePartnerKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function needsDarkBadge(name: string, logoUrl?: string | null): boolean {
  const haystack = `${name} ${logoUrl ?? ''}`.toLowerCase();
  return (
    haystack.includes('korea pro viza') || haystack.includes('partner-04')
  );
}

export default function PartnerLogos({
  partners = [],
}: {
  partners?: DynamicPartner[];
}) {
  const t = useTranslations('Partners');

  // Merge custom CMS partners with built-in partners (deduplicating by name)
  // so adding 1 partner in /admin/content never wipes out the existing showcase.
  const seenNames = new Set<string>();
  const mergedTiles: ResolvedPartnerTile[] = [];

  for (const partner of partners) {
    const key = normalizePartnerKey(partner.name);
    if (!key || seenNames.has(key)) continue;
    seenNames.add(key);

    const hasValidLogo = isConfiguredImageUrl(partner.logo_url);
    const safeWebsite =
      partner.website_url && isSafeHttpUrl(partner.website_url)
        ? partner.website_url
        : null;
    const isDarkMark = needsDarkBadge(partner.name, partner.logo_url);

    mergedTiles.push({
      id: partner.id,
      name: partner.name,
      logoSrc: hasValidLogo ? (partner.logo_url as string).trim() : null,
      websiteUrl: safeWebsite,
      imageClassName: 'object-contain p-1.5',
      darkBadgeClassName: isDarkMark
        ? 'bg-[#260C10] border border-[#0A192F]/15 rounded-xl w-[132px] h-[76px] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
        : undefined,
    });
  }

  for (const item of FALLBACK_LOGOS) {
    const label = t(item.labelKey);
    const key = normalizePartnerKey(label);
    if (seenNames.has(key)) continue;
    seenNames.add(key);

    mergedTiles.push({
      id: item.id,
      name: label,
      logoSrc: item.src,
      websiteUrl: null,
      imageClassName: item.imageClassName,
      darkBadgeClassName: item.darkBadgeClassName,
    });
  }

  return (
    <section
      id="partners"
      className="py-16 md:py-24 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 md:mb-12">
          <h2 className="font-editorial text-[1.75rem] sm:text-[2.25rem] font-semibold leading-[1.2] tracking-[-0.015em] text-[#111827] text-balance">
            {t('title')}
          </h2>
          <p className="mt-3 text-base text-[#4B5563] leading-relaxed">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {mergedTiles.map((tile) => {
            const tileBody = (
              <>
                <div className="w-full h-24 flex items-center justify-center overflow-hidden">
                  {tile.logoSrc ? (
                    tile.darkBadgeClassName ? (
                      <div
                        className={`relative overflow-hidden ${tile.darkBadgeClassName}`}
                      >
                        <Image
                          src={tile.logoSrc}
                          alt={tile.name}
                          fill
                          sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 18vw"
                          className={tile.imageClassName}
                        />
                      </div>
                    ) : (
                      <div className="relative w-full h-full">
                        <Image
                          src={tile.logoSrc}
                          alt={tile.name}
                          fill
                          sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 18vw"
                          className={tile.imageClassName}
                        />
                      </div>
                    )
                  ) : (
                    <span className="text-sm font-semibold text-[#111827] text-center line-clamp-2 px-2">
                      {tile.name}
                    </span>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-[#ECECE7] w-full flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#4B5563] truncate">
                    {tile.name}
                  </span>
                  {tile.websiteUrl ? (
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-[#0B489A] shrink-0"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              </>
            );

            const tileClass =
              'group flex flex-col justify-between bg-white border border-[#E5E5E0] hover:border-[#0B489A]/45 rounded-2xl p-4 sm:p-5 transition-colors shadow-[0_1px_2px_rgba(17,24,39,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]';

            return tile.websiteUrl ? (
              <a
                key={tile.id}
                href={tile.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${tile.name} — ${t('visitWebsite')}`}
                className={tileClass}
              >
                {tileBody}
              </a>
            ) : (
              <div key={tile.id} className={tileClass}>
                {tileBody}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
