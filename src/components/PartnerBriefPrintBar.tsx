'use client';

import { ArrowLeft, Printer, Calendar } from 'lucide-react';
import { Link } from '@/i18n/routing';

interface PartnerBriefPrintBarProps {
  backLabel: string;
  printLabel: string;
  contactLabel: string;
}

export default function PartnerBriefPrintBar({
  backLabel,
  printLabel,
  contactLabel,
}: PartnerBriefPrintBarProps) {
  return (
    <div className="print:hidden sticky top-16 md:top-20 z-30 bg-[#FBFBF9]/95 backdrop-blur-md border-b border-[#E5E5E0]">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#CFCFC7] bg-white text-sm font-semibold text-[#111827] hover:bg-[#F4F4F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
          >
            <Calendar className="w-4 h-4 shrink-0 text-[#0B489A]" aria-hidden="true" />
            <span>{contactLabel}</span>
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B489A] hover:bg-[#083675] text-white text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{printLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
