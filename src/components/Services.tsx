'use client';

import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';

const SERVICE_STAGES = [
  'consultation',
  'selection',
  'admission',
  'documentation',
  'scholarship',
  'visa',
  'predeparture',
] as const;

export default function Services() {
  const t = useTranslations('Services');

  return (
    <section
      id="services"
      className="py-16 md:py-28 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Intro */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 min-w-0">
            <h2 className="font-editorial text-[1.9rem] sm:text-[2.35rem] lg:text-[2.65rem] font-semibold leading-[1.14] tracking-[-0.02em] text-[#111827] text-balance">
              {t('title')}
            </h2>
            <p className="mt-4 text-base text-[#4B5563] leading-relaxed max-w-[46ch]">
              {t('subtitle')}
            </p>

            <div className="mt-8 p-5 rounded-xl bg-[#FBFBF9] border border-[#E5E5E0]">
              <p className="text-sm text-[#4B5563] leading-relaxed">
                {t('assuranceNote')}
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B489A] hover:text-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
              >
                <span>{t('startCta')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Vertical 7-Stage Architectural Roadmap (Zero Orphan Rows) */}
          <div className="lg:col-span-8 min-w-0">
            <ol className="relative border-l border-[#E5E5E0] ml-4 sm:ml-5">
              {SERVICE_STAGES.map((stage, index) => {
                const cleanTitle = t(`items.${stage}.title`).replace(
                  /^\d+\.\s*/,
                  ''
                );
                const isFinalStage = index === SERVICE_STAGES.length - 1;
                const stepNumber = String(index + 1).padStart(2, '0');

                return (
                  <li
                    key={stage}
                    className={`relative pl-8 sm:pl-11 ${
                      isFinalStage ? 'pb-0' : 'pb-8 sm:pb-9'
                    }`}
                  >
                    {/* Step Marker Node on Timeline Spine */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[19px] sm:-left-[21px] top-0.5 w-9 h-9 sm:w-10 sm:h-10 rounded-lg border font-mono text-xs font-semibold tabular-nums flex items-center justify-center ${
                        isFinalStage
                          ? 'bg-[#0A192F] border-[#0A192F] text-[#F3D999]'
                          : 'bg-white border-[#C7DDF8] text-[#0B489A]'
                      }`}
                    >
                      {stepNumber}
                    </span>

                    <div
                      className={`min-w-0 ${
                        isFinalStage
                          ? 'p-5 sm:p-6 rounded-xl bg-[#FBFBF9] border border-[#E5E5E0]'
                          : 'pb-7 sm:pb-8 border-b border-[#ECECE7]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-lg sm:text-[1.2rem] font-semibold text-[#111827] tracking-[-0.01em]">
                          {cleanTitle}
                        </h3>
                        <span className="shrink-0 font-mono text-[11px] font-medium text-[#6B7280] tabular-nums">
                          {stepNumber} / 07
                        </span>
                      </div>
                      <p className="mt-2 text-[15px] text-[#4B5563] leading-relaxed max-w-[60ch]">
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
