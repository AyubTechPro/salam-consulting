import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const t = useTranslations('Common');

  return (
    <main className="flex flex-col items-center justify-center min-h-[75vh] bg-[#FBFBF9] px-4 py-24 text-center">
      <div className="bg-white border border-[#E5E5E0] rounded-2xl p-8 sm:p-12 max-w-md w-full shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
        <p className="font-mono text-xs font-semibold text-[#0B489A] tabular-nums mb-3">
          {t('notFoundSubtitle')}
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#111827] tracking-[-0.02em] mb-3">
          {t('notFoundTitle')}
        </h1>
        <p className="text-[15px] text-[#4B5563] leading-relaxed mb-8">
          {t('notFoundDescription')}
        </p>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 rounded-lg bg-[#0B489A] text-white text-sm font-semibold hover:bg-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('returnHome')}</span>
        </Link>
      </div>
    </main>
  );
}
