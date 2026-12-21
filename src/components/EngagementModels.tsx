'use client';

import { useTranslations } from 'next-intl';
import { ArrowRight, FileText } from 'lucide-react';
import { Link } from '@/i18n/routing';

const MODEL_KEYS = ['agreement', 'pipeline', 'delegations', 'mobility'] as const;

export default function EngagementModels() {
  const t = useTranslations('EngagementModels');

  return (
    <section
      id="engagement-models"
      className="py-16 md:py-24 bg-[#FBFBF9] border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 40% Editorial Anchor */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 min-w-0">
            <h2 className="font-editorial text-[1.9rem] sm:text-[2.35rem] lg:text-[2.6rem] font-semibold leading-[1.14] tracking-[-0.02em] text-[#111827] text-balance">
              {t('title')}
            </h2>
            <p className="mt-4 text-base text-[#4B5563] leading-[1.65] max-w-[46ch]">
              {t('subtitle')}
            </p>

            <div className="mt-8 pt-6 border-t border-[#E5E5E0] flex flex-col gap-3">
              <Link
                href="/partners-brief"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B489A] hover:text-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded w-fit"
              >
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('factSheetLink')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded w-fit"
              >
                <span>{t('contactLink')}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 60% Hairline-Ruled Architectural Rows */}
          <div className="lg:col-span-7 min-w-0">
            <div className="border-t border-[#E5E5E0] divide-y divide-[#E5E5E0]">
              {MODEL_KEYS.map((key, index) => (
                <div
                  key={key}
                  className="py-7 sm:py-8 first:pt-6 last:pb-2 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-4 min-w-0">
                    <span className="block font-mono text-xs font-semibold text-[#0B489A] tabular-nums mb-1">
                      0{index + 1}
                    </span>
                    <p className="text-xs font-medium text-[#6B7280]">
                      {t(`items.${key}.scope`)}
                    </p>
                  </div>
                  <div className="sm:col-span-8 min-w-0">
                    <h3 className="text-lg sm:text-[1.1875rem] font-semibold text-[#111827] tracking-[-0.01em] leading-snug">
                      {t(`items.${key}.title`)}
                    </h3>
                    <p className="mt-2.5 text-[15px] text-[#4B5563] leading-[1.65] max-w-[58ch]">
                      {t(`items.${key}.description`)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
