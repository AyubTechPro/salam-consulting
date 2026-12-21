'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  ArrowRight,
  Award,
  BookOpen,
  Languages,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { resolveAssetUrl } from '@/lib/url';

const DEFAULT_FALLBACK_IMAGE = '/destinations/korea.webp';

type DestinationFactKey =
  | 'korea'
  | 'turkiye'
  | 'malaysia'
  | 'china'
  | 'azerbaijan'
  | 'uzbekistan'
  | 'default';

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

interface ResolvedDestinationCard {
  id: string;
  factKey: DestinationFactKey;
  name: string;
  description: string;
  image: string;
}

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function matchDestinationFactKey(idOrName: string): DestinationFactKey {
  const value = idOrName.toLowerCase();
  if (value.includes('korea') || value.includes('коре')) return 'korea';
  if (
    value.includes('turk') ||
    value.includes('türk') ||
    value.includes('турц') ||
    value.includes('турк')
  ) {
    return 'turkiye';
  }
  if (value.includes('malays') || value.includes('малайз')) return 'malaysia';
  if (value.includes('china') || value.includes('кита') || value.includes('чин')) {
    return 'china';
  }
  if (
    value.includes('azerb') ||
    value.includes('азерб') ||
    value.includes('озарб')
  ) {
    return 'azerbaijan';
  }
  if (
    value.includes('uzbek') ||
    value.includes('узбек') ||
    value.includes('ӯзбек')
  ) {
    return 'uzbekistan';
  }
  return 'default';
}

export default function Destinations({
  destinations = [],
}: {
  destinations?: DynamicDestination[];
}) {
  const t = useTranslations('Destinations');

  // Merge custom Supabase CMS destinations with the 6 built-in localized corridors
  // (deduplicating by normalized name / corridor key) so publishing 1 custom entry
  // never wipes out the 6 built-in study destinations.
  const seenNames = new Set<string>();
  const seenFactKeys = new Set<DestinationFactKey>();
  const items: ResolvedDestinationCard[] = [];

  for (const dest of destinations) {
    const normalized = normalizeName(dest.name);
    if (!normalized || seenNames.has(normalized)) continue;
    seenNames.add(normalized);

    const factKey = matchDestinationFactKey(`${dest.id} ${dest.name}`);
    if (factKey !== 'default') {
      seenFactKeys.add(factKey);
    }

    items.push({
      id: dest.id,
      factKey,
      name: dest.name,
      description: dest.description || '',
      image: resolveAssetUrl(dest.image_url, DEFAULT_FALLBACK_IMAGE),
    });
  }

  for (const dest of FALLBACK_DESTINATIONS) {
    const localizedName = t(dest.id);
    const normalized = normalizeName(localizedName);
    if (seenNames.has(normalized) || seenFactKeys.has(dest.id)) continue;
    seenNames.add(normalized);
    seenFactKeys.add(dest.id);

    items.push({
      id: dest.id,
      factKey: dest.id,
      name: localizedName,
      description: t(`${dest.id}Desc`),
      image: dest.image,
    });
  }

  return (
    <section
      id="destinations"
      className="pt-12 pb-16 md:pt-16 md:pb-24 bg-[#FBFBF9] border-b border-[#E5E5E0]"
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

        {/* Balanced 3-Column Architectural Destination Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((dest, index) => {
            const languages = t(`facts.${dest.factKey}.languages`);
            const scholarships = t(`facts.${dest.factKey}.scholarships`);
            const fields = t(`facts.${dest.factKey}.fields`);
            const intakes = t(`facts.${dest.factKey}.intakes`);

            return (
              <article
                key={dest.id}
                className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#E5E5E0] hover:border-[#CFCFC7] transition-colors shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
              >
                {/* Clean City Photography Header */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A192F]">
                  <Image
                    src={dest.image}
                    alt={dest.name}
                    fill
                    priority={index < 3}
                    sizes="(max-width: 768px) 96vw, (max-width: 1200px) 46vw, 405px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/85 via-[#0A192F]/20 to-transparent" />

                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                    <h2 className="font-editorial text-2xl sm:text-[1.65rem] font-semibold text-white tracking-[-0.015em] leading-tight">
                      {dest.name}
                    </h2>
                    <span className="shrink-0 text-xs font-medium text-white/85">
                      {intakes}
                    </span>
                  </div>
                </div>

                {/* Editorial Description + Structured Academic Fact Strip */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  {dest.description ? (
                    <p className="text-[14.5px] text-[#4B5563] leading-relaxed">
                      {dest.description}
                    </p>
                  ) : null}

                  <dl className="mt-5 mb-6 pt-4 border-t border-[#ECECE7] grid grid-cols-2 gap-x-4 gap-y-3.5">
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6B7280]">
                        <Languages
                          className="w-3.5 h-3.5 text-[#0B489A] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {t('factLabels.languages')}
                        </span>
                      </dt>
                      <dd className="mt-1 text-[13px] font-semibold text-[#111827] leading-snug">
                        {languages}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6B7280]">
                        <Award
                          className="w-3.5 h-3.5 text-[#9A6700] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {t('factLabels.scholarships')}
                        </span>
                      </dt>
                      <dd className="mt-1 text-[13px] font-semibold text-[#111827] leading-snug">
                        {scholarships}
                      </dd>
                    </div>

                    <div className="col-span-2 min-w-0 pt-2.5 border-t border-[#F4F4F1]">
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6B7280]">
                        <BookOpen
                          className="w-3.5 h-3.5 text-[#0B489A] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t('factLabels.fields')}</span>
                      </dt>
                      <dd className="mt-1 text-[13px] font-medium text-[#374151] leading-snug">
                        {fields}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto pt-4 border-t border-[#ECECE7]">
                    <Link
                      href="/contact"
                      className="inline-flex w-full items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-[#FBFBF9] border border-[#E5E5E0] text-sm font-semibold text-[#111827] hover:bg-[#0B489A] hover:text-white hover:border-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
                    >
                      <span>{t('inquireDestination')}</span>
                      <ArrowRight
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Hairline-Ruled Structured Comparison Table (Clean Semantic Extraction for Students, Parents & AI Overviews) */}
        <div className="mt-14 md:mt-16 pt-10 border-t border-[#E5E5E0]">
          <div className="max-w-2xl mb-6">
            <h2 className="font-editorial text-2xl sm:text-[1.75rem] font-semibold leading-[1.2] tracking-[-0.015em] text-[#111827]">
              {t('comparisonTitle')}
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] text-[#4B5563] leading-relaxed">
              {t('comparisonSubtitle')}
            </p>
          </div>

          <div className="overflow-x-auto bg-white border border-[#E5E5E0] rounded-2xl">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">{t('comparisonTitle')}</caption>
              <thead>
                <tr className="bg-[#F4F4F1] border-b border-[#E5E5E0] text-xs font-semibold text-[#111827]">
                  <th scope="col" className="py-3.5 px-5 whitespace-nowrap">
                    {t('factLabels.country')}
                  </th>
                  <th scope="col" className="py-3.5 px-4 whitespace-nowrap">
                    {t('factLabels.languages')}
                  </th>
                  <th scope="col" className="py-3.5 px-4 whitespace-nowrap">
                    {t('factLabels.scholarships')}
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    {t('factLabels.fields')}
                  </th>
                  <th scope="col" className="py-3.5 px-5 whitespace-nowrap">
                    {t('factLabels.intakes')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECE7]">
                {items.map((dest) => (
                  <tr
                    key={`compare-${dest.id}`}
                    className="hover:bg-[#FBFBF9] transition-colors"
                  >
                    <th
                      scope="row"
                      className="py-3.5 px-5 font-semibold text-[#111827] whitespace-nowrap"
                    >
                      {dest.name}
                    </th>
                    <td className="py-3.5 px-4 text-[#4B5563] whitespace-nowrap">
                      {t(`facts.${dest.factKey}.languages`)}
                    </td>
                    <td className="py-3.5 px-4 text-[#4B5563]">
                      {t(`facts.${dest.factKey}.scholarships`)}
                    </td>
                    <td className="py-3.5 px-4 text-[#4B5563]">
                      {t(`facts.${dest.factKey}.fields`)}
                    </td>
                    <td className="py-3.5 px-5 text-[#4B5563] whitespace-nowrap">
                      {t(`facts.${dest.factKey}.intakes`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
