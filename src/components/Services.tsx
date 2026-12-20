'use client';

import { useTranslations } from 'next-intl';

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
      className="py-16 md:py-24 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 md:mb-16">
          <h2 className="font-editorial text-[1.75rem] sm:text-[2.25rem] lg:text-[2.75rem] font-semibold leading-[1.15] tracking-[-0.015em] text-[#111827] text-balance">
            {t('title')}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-[58ch]">
            {t('subtitle')}
          </p>
        </div>

        {/* Genuine 7-stage sequential advisory roadmap */}
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E5E5E0] rounded-2xl overflow-hidden bg-white">
          {SERVICE_STAGES.map((stage, index) => {
            const cleanTitle = t(`items.${stage}.title`).replace(/^\d+\.\s*/, '');
            const isLastWide = index === SERVICE_STAGES.length - 1;
            return (
              <li
                key={stage}
                className={`p-6 sm:p-8 border-r border-b border-[#E5E5E0] flex flex-col justify-between bg-[#FBFBF9] hover:bg-white transition-colors ${
                  isLastWide ? 'md:col-span-2 lg:col-span-3 bg-[#EEF4FC]/45' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-5">
                  <span className="font-mono text-xs font-semibold text-[#0B489A] bg-[#EEF4FC] border border-[#C7DDF8] px-2.5 py-1 rounded-md tabular-nums">
                    {String(index + 1).padStart(2, '0')} / 07
                  </span>
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#111827] tracking-[-0.01em]">
                    {cleanTitle}
                  </h3>
                  <p className="mt-2.5 text-[15px] text-[#4B5563] leading-relaxed max-w-[60ch]">
                    {t(`items.${stage}.description`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
