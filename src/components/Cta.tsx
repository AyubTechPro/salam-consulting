'use client';

import { useTranslations } from 'next-intl';
import { ArrowRight, FileText } from 'lucide-react';
import { Link } from '@/i18n/routing';
import {
  WinterCtaBackdrop,
  WinterStarMark,
  useIsWinterClient,
} from '@/components/WinterOrnaments';

export default function Cta() {
  const tCta = useTranslations('Cta');
  const tWinter = useTranslations('Winter');
  const isWinter = useIsWinterClient();

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-[#0A192F] text-white print:hidden">
      {isWinter ? <WinterCtaBackdrop /> : null}

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 min-w-0">
            {isWinter ? (
              <p className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-[#F3D999]">
                <WinterStarMark className="w-3.5 h-3.5 shrink-0 text-[#E5B95C]" />
                <span>{tWinter('ctaSeasonNote')}</span>
              </p>
            ) : null}

            <h2 className="font-editorial text-[2rem] sm:text-[2.5rem] lg:text-[2.85rem] font-semibold leading-[1.14] tracking-[-0.02em] text-white text-balance">
              {tCta('title')}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-[58ch]">
              {tCta('description')}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-stretch xl:items-center lg:justify-end gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white text-[#0A192F] text-[15px] font-semibold hover:bg-[#EEF4FC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A192F]"
            >
              <span>{tCta('primaryBtn')}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>

            <Link
              href="/partners-brief"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-white/25 text-white text-[15px] font-semibold hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A192F]"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tCta('secondaryBtn')}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
