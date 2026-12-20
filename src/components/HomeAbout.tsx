'use client';

import { useTranslations } from 'next-intl';
import { GraduationCap, Building2 } from 'lucide-react';

export default function HomeAbout() {
  const t = useTranslations('HomeAbout');

  return (
    <section
      id="about"
      className="py-16 md:py-28 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Institutional Origin Statement */}
          <div className="lg:col-span-7 min-w-0">
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.15rem] lg:text-[2.5rem] font-semibold leading-[1.24] tracking-[-0.015em] text-[#111827] text-balance">
              {t.rich('title', {
                name: (chunks) => (
                  <span className="text-[#0B489A]">{chunks}</span>
                ),
              })}
            </h2>

            <p className="mt-6 text-base sm:text-lg text-[#4B5563] leading-[1.65] max-w-[60ch]">
              {t('description')}
            </p>

            <div className="mt-8 pt-6 border-t border-[#E5E5E0] flex flex-wrap items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-semibold text-[#111827]">
                  {t('founderRole')}
                </p>
                <p className="text-[#6B7280] mt-0.5">{t('foundedMeta')}</p>
              </div>
              <span className="font-mono text-xs text-[#4B5563] bg-[#F4F4F1] border border-[#E5E5E0] px-3 py-1.5 rounded-md">
                {t('locationMeta')}
              </span>
            </div>
          </div>

          {/* Right: Dual Institutional Mandate (Student vs. B2B University MoU) */}
          <div className="lg:col-span-5 flex flex-col gap-5 min-w-0">
            <div className="p-6 sm:p-7 rounded-2xl bg-[#FBFBF9] border border-[#E5E5E0]">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-9 h-9 rounded-lg bg-[#EEF4FC] text-[#0B489A] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold text-[#111827]">
                  {t('studentMandateTitle')}
                </h3>
              </div>
              <p className="text-[15px] text-[#4B5563] leading-relaxed">
                {t('studentMandateDesc')}
              </p>
            </div>

            <div className="p-6 sm:p-7 rounded-2xl bg-[#FEF8E7] border border-[#F3D999]">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-9 h-9 rounded-lg bg-white border border-[#F3D999] text-[#9A6700] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold text-[#111827]">
                  {t('partnerMandateTitle')}
                </h3>
              </div>
              <p className="text-[15px] text-[#4B5563] leading-relaxed">
                {t('partnerMandateDesc')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
