'use client';

import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';

export default function HomeAbout() {
  const t = useTranslations('HomeAbout');

  const ledgerRows = [
    { label: t('milestones.hqLabel'), value: t('milestones.hqValue') },
    { label: t('milestones.foundedLabel'), value: t('milestones.foundedValue') },
    { label: t('milestones.knuLabel'), value: t('milestones.knuValue') },
    { label: t('milestones.busanLabel'), value: t('milestones.busanValue') },
    { label: t('milestones.scopeLabel'), value: t('milestones.scopeValue') },
  ];

  return (
    <section
      id="about"
      className="py-16 md:py-24 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 60%: Factual Third-Person Company Profile */}
          <div className="lg:col-span-7 min-w-0">
            <h2
              id="about-heading"
              className="font-editorial text-[1.75rem] sm:text-[2.15rem] lg:text-[2.45rem] font-semibold leading-[1.22] tracking-[-0.015em] text-[#111827] text-balance"
            >
              {t('title')}
            </h2>

            <div className="mt-6 space-y-4 text-[15.5px] sm:text-base text-[#4B5563] leading-[1.72] max-w-[62ch]">
              <p id="about-summary">{t('paragraph1')}</p>
              <p>{t('paragraph2')}</p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/partners-brief"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B489A] hover:text-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
              >
                <span>{t('factSheetCta')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/study-abroad"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
              >
                <span>{t('studyAbroadCta')}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 40%: Hairline-Ruled Verified Entity Record */}
          <div className="lg:col-span-5 min-w-0">
            <h3 className="text-sm font-semibold text-[#111827] pb-4 border-b border-[#111827]">
              {t('ledgerTitle')}
            </h3>

            <dl className="divide-y divide-[#E5E5E0] border-b border-[#E5E5E0]">
              {ledgerRows.map((row) => (
                <div
                  key={row.label}
                  className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
                >
                  <dt className="sm:col-span-4 text-xs font-medium text-[#6B7280]">
                    {row.label}
                  </dt>
                  <dd className="sm:col-span-8 text-sm font-medium text-[#111827] leading-snug">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
