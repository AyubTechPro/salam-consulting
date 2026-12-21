'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { FAQ_KEYS, type FaqKey } from '@/lib/seo';

export default function Faq() {
  const t = useTranslations('Faq');
  const [openKey, setOpenKey] = useState<FaqKey | null>('q1');

  const toggleItem = (key: FaqKey) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <section
      id="faq"
      className="py-16 md:py-24 bg-white border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 40% Editorial Intro */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 min-w-0">
            <h2 className="font-editorial text-[1.9rem] sm:text-[2.35rem] lg:text-[2.6rem] font-semibold leading-[1.14] tracking-[-0.02em] text-[#111827] text-balance">
              {t('title')}
            </h2>
            <p className="mt-4 text-base text-[#4B5563] leading-[1.65] max-w-[44ch]">
              {t('subtitle')}
            </p>

            <div className="mt-8 pt-6 border-t border-[#E5E5E0]">
              <p className="text-sm text-[#4B5563]">{t('contactPrompt')}</p>
              <Link
                href="/contact"
                className="mt-2.5 inline-flex items-center gap-2 text-sm font-semibold text-[#0B489A] hover:text-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
              >
                <span>{t('contactLink')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 60% Hairline-Ruled Answer-First Accordion */}
          <div className="lg:col-span-7 min-w-0">
            <div className="border-t border-[#E5E5E0] divide-y divide-[#E5E5E0]">
              {FAQ_KEYS.map((key) => {
                const isOpen = openKey === key;
                const panelId = `faq-panel-${key}`;
                const buttonId = `faq-trigger-${key}`;

                return (
                  <div key={key} className="py-5 sm:py-6">
                    <h3 className="m-0">
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(key)}
                        className="w-full text-left flex items-start justify-between gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded-md"
                      >
                        <span className="text-base sm:text-[1.0625rem] font-semibold text-[#111827] group-hover:text-[#0B489A] transition-colors leading-snug">
                          {t(`items.${key}.question`)}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`shrink-0 mt-0.5 w-7 h-7 rounded-md border flex items-center justify-center transition-colors ${
                            isOpen
                              ? 'border-[#0B489A] bg-[#EEF4FC] text-[#0B489A]'
                              : 'border-[#E5E5E0] bg-white text-[#4B5563] group-hover:border-[#CFCFC7]'
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!isOpen}
                      className="pt-3.5 pr-8"
                    >
                      <p className="text-[15px] text-[#4B5563] leading-[1.68] max-w-[62ch]">
                        {t(`items.${key}.answer`)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
