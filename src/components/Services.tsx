'use client';

import { useTranslations } from 'next-intl';
import { ArrowRight, FileText } from 'lucide-react';
import { Link } from '@/i18n/routing';

const SERVICE_STAGES = [
  'consultation',
  'selection',
  'documentation',
  'admission',
  'scholarship',
  'visa',
  'predeparture',
] as const;

export default function Services() {
  const t = useTranslations('Services');

  return (
    <section
      id="services"
      className="py-16 md:py-24 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 40% Sticky Editorial Brief */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 min-w-0">
            <h2 className="font-editorial text-[1.9rem] sm:text-[2.35rem] lg:text-[2.6rem] font-semibold leading-[1.14] tracking-[-0.02em] text-[#111827] text-balance">
              {t('title')}
            </h2>
            <p className="mt-4 text-base text-[#4B5563] leading-[1.65] max-w-[46ch]">
              {t('subtitle')}
            </p>

            <p className="mt-6 pl-4 border-l-2 border-[#0B489A] text-sm text-[#374151] leading-relaxed max-w-[44ch]">
              {t('assuranceNote')}
            </p>

            <div className="mt-7 flex flex-col gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B489A] hover:text-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded w-fit"
              >
                <span>{t('startCta')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href="/partners-brief"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded w-fit"
              >
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('factSheetCta')}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 60% Hairline-Ruled 7-Stage Student Advisory Roadmap */}
          <div className="lg:col-span-7 min-w-0">
            <ol className="border-t border-[#E5E5E0] divide-y divide-[#E5E5E0]">
              {SERVICE_STAGES.map((stage, index) => {
                const cleanTitle = t(`items.${stage}.title`).replace(
                  /^\d+\.\s*/,
                  ''
                );
                const stepNumber = String(index + 1).padStart(2, '0');

                return (
                  <li
                    key={stage}
                    className="py-6 sm:py-7 first:pt-6 last:pb-2 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                  >
                    <span className="sm:col-span-2 font-mono text-xs font-semibold text-[#0B489A] tabular-nums">
                      {stepNumber}
                    </span>
                    <div className="sm:col-span-10 min-w-0">
                      <h3 className="text-lg font-semibold text-[#111827] tracking-[-0.01em] leading-snug">
                        {cleanTitle}
                      </h3>
                      <p className="mt-2 text-[15px] text-[#4B5563] leading-[1.65] max-w-[58ch]">
                        {t(`items.${stage}.description`)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
