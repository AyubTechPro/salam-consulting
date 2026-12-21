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
  /** Per-logo optical normalization so all marks read at balanced scale */
  imageClassName: string;
  /** Intentional dark inner badge for dark-ground partner marks */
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

function needsDarkBadge(name: string, logoUrl?: string | null): boolean {
  const haystack = `${name} ${logoUrl ?? ''}`.toLowerCase();
  return (
    haystack.includes('korea pro viza') ||
    haystack.includes('partner-04')
  );
}

export default function PartnerLogos({
  partners = [],
}: {
  partners?: DynamicPartner[];
}) {
  const t = useTranslations('Partners');

  return (
    <section
      id="partners"
      className="py-16 md:py-24 bg-[#FBFBF9] border-b border-[#E5E5E0]"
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
          {partners.length > 0
            ? partners.map((partner) => {
                const hasValidLogo = isConfiguredImageUrl(partner.logo_url);
                const safeWebsite =
                  partner.website_url && isSafeHttpUrl(partner.website_url)
                    ? partner.website_url
                    : null;
                const isDarkMark = needsDarkBadge(
                  partner.name,
                  partner.logo_url
                );

                const tileBody = (
                  <>
                    <div className="w-full h-24 flex items-center justify-center overflow-hidden">
                      {hasValidLogo ? (
                        isDarkMark ? (
                          <div className="relative w-[132px] h-[76px] rounded-xl bg-[#260C10] border border-[#0A192F]/15 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <Image
                              src={(partner.logo_url as string).trim()}
                              alt={partner.name}
                              fill
                              sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 18vw"
                              className="object-contain p-1.5"
                            />
                          </div>
                        ) : (
                          <div className="relative w-full h-full">
                            <Image
                              src={(partner.logo_url as string).trim()}
                              alt={partner.name}
                              fill
                              sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 18vw"
                              className="object-contain p-1.5"
                            />
                          </div>
                        )
                      ) : (
                        <span className="text-sm font-semibold text-[#111827] text-center line-clamp-2 px-2">
                          {partner.name}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-[#ECECE7] w-full flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#4B5563] truncate">
                        {partner.name}
                      </span>
                      {safeWebsite ? (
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

                return safeWebsite ? (
                  <a
                    key={partner.id}
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${partner.name} — ${t('visitWebsite')}`}
                    className={tileClass}
                  >
                    {tileBody}
                  </a>
                ) : (
                  <div key={partner.id} className={tileClass}>
                    {tileBody}
                  </div>
                );
              })
            : FALLBACK_LOGOS.map((item) => {
                const label = t(item.labelKey);
                return (
                  <div
                    key={item.id}
                    className="group flex flex-col justify-between bg-white border border-[#E5E5E0] hover:border-[#0B489A]/35 rounded-2xl p-4 sm:p-5 transition-colors shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
                  >
                    <div className="w-full h-24 flex items-center justify-center overflow-hidden">
                      {item.darkBadgeClassName ? (
                        <div
                          className={`relative overflow-hidden ${item.darkBadgeClassName}`}
                        >
                          <Image
                            src={item.src}
                            alt={label}
                            fill
                            sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 18vw"
                            className={item.imageClassName}
                          />
                        </div>
                      ) : (
                        <div className="relative w-full h-full">
                          <Image
                            src={item.src}
                            alt={label}
                            fill
                            sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 18vw"
                            className={item.imageClassName}
                          />
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#ECECE7] w-full flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#4B5563] truncate">
                        {label}
                      </span>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
