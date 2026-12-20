'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';

export default function LocaleError({
  error,
  reset,
  retry,
}: {
  error: unknown;
  reset?: () => void;
  retry?: () => void;
}) {
  const t = useTranslations('Common');

  useEffect(() => {
    console.error('Route segment error:', error);
  }, [error]);

  const handleRecover = () => {
    if (typeof retry === 'function') {
      retry();
    } else if (typeof reset === 'function') {
      reset();
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-24 bg-[#FBFBF9]">
      <div className="max-w-md w-full bg-white border border-[#E5E5E0] rounded-2xl p-8 text-center">
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#111827] mb-3">
          {t('errorTitle')}
        </h1>
        <p className="text-sm text-[#4B5563] leading-relaxed mb-6">
          {t('errorDescription')}
        </p>
        <button
          type="button"
          onClick={handleRecover}
          className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#0B489A] text-white text-sm font-semibold hover:bg-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
        >
          {t('tryAgain')}
        </button>
      </div>
    </main>
  );
}
