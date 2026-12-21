'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { ArrowRight, FileText, MapPin } from 'lucide-react';
import {
  WinterStarMark,
  useIsWinterClient,
} from '@/components/WinterOrnaments';

export default function Hero() {
  const t = useTranslations('Hero');
  const tWinter = useTranslations('Winter');
  const isWinter = useIsWinterClient();

  const facts = [
    { label: t('facts.foundedLabel'), value: t('facts.foundedValue') },
    { label: t('facts.corridorsLabel'), value: t('facts.corridorsValue') },
    { label: t('facts.agreementsLabel'), value: t('facts.agreementsValue') },
    { label: t('facts.languagesLabel'), value: t('facts.languagesValue') },
  ];

  return (
    <section className="pt-10 pb-16 md:pt-16 md:pb-24 bg-[#FBFBF9] border-b border-[#E5E5E0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Lead Column */}
          <div className="lg:col-span-7 min-w-0">
            {isWinter ? (
              <div className="mb-5 flex items-center gap-2.5 text-xs font-medium text-[#9A6700]">
                <WinterStarMark className="w-3.5 h-3.5 shrink-0 text-[#B47B00]" />
                <span>{tWinter('heroSeasonNote')}</span>
                <span
                  aria-hidden="true"
                  className="hidden sm:block h-px w-12 bg-gradient-to-r from-[#E5B95C]/70 to-transparent"
                />
              </div>
            ) : null}

            <h1 className="font-editorial text-[2.25rem] sm:text-[3rem] lg:text-[3.75rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#111827] text-balance">
              {t('title')}
            </h1>

            <p className="mt-6 text-lg md:text-[1.125rem] leading-[1.68] text-[#4B5563] max-w-[58ch]">
              {t('description')}
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#0B489A] text-white text-[15px] font-semibold hover:bg-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
              >
                <span>{t('primaryBtn')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/partners-brief"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-[#CFCFC7] bg-white text-[#111827] text-[15px] font-semibold hover:bg-[#F4F4F1] hover:border-[#9CA3AF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
              >
                <FileText className="w-4 h-4 shrink-0 text-[#0B489A]" aria-hidden="true" />
                <span>{t('secondaryBtn')}</span>
              </Link>
            </div>

            <div className="mt-4">
              <Link
                href="/study-abroad"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
              >
                <span>{t('studentLink')}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            {/* Verifiable Institutional Facts Strip */}
            <dl className="mt-10 pt-8 border-t border-[#E5E5E0] grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5">
              {facts.map((fact) => (
                <div key={fact.label} className="min-w-0">
                  <dt className="text-xs font-medium text-[#6B7280]">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#111827] leading-snug">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Composed Editorial Photography Frame */}
          <div className="lg:col-span-5 min-w-0">
            <div className="relative bg-white border border-[#E5E5E0] rounded-2xl p-2.5 overflow-hidden">
              {isWinter ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E5B95C]/80 to-transparent"
                />
              ) : null}
              <div className="grid grid-cols-12 gap-2.5">
                <div className="col-span-7 relative aspect-[4/5] rounded-xl overflow-hidden bg-[#0A192F]">
                  <Image
                    src="/partners/event-12.webp"
                    alt={t('photoAltSigning')}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 58vw, 24vw"
                    className="object-cover object-[50%_28%]"
                  />
                </div>
                <div className="col-span-5 flex flex-col gap-2.5">
                  <div className="relative flex-1 min-h-[140px] rounded-xl overflow-hidden bg-[#0A192F]">
                    <Image
                      src="/destinations/korea.webp"
                      alt={t('photoAltKorea')}
                      fill
                      sizes="(max-width: 1024px) 38vw, 18vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="relative flex-1 min-h-[140px] rounded-xl overflow-hidden bg-[#0A192F]">
                    <Image
                      src="/destinations/turkiye.webp"
                      alt={t('photoAltTurkiye')}
                      fill
                      sizes="(max-width: 1024px) 38vw, 18vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="px-3 pt-3.5 pb-1.5">
                <p className="text-sm font-semibold text-[#111827] leading-snug">
                  {t('photoCaptionTitle')}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#6B7280]">
                  <MapPin className="w-3.5 h-3.5 text-[#0B489A] shrink-0" aria-hidden="true" />
                  <span>{t('photoCaptionLocation')}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
