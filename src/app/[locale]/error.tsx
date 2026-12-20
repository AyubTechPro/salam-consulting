'use client';

import { useEffect } from 'react';

export default function LocaleError({
  error,
  reset,
  retry,
}: {
  error: unknown;
  reset?: () => void;
  retry?: () => void;
}) {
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
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-20 bg-[#FBFBF9]">
      <div className="max-w-md w-full bg-white border border-[#E5E5E0] rounded-2xl p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#0B489A] mb-3">
          Salam Consulting
        </p>
        <h1 className="text-2xl font-semibold text-[#111827] mb-3">
          Something went wrong
        </h1>
        <p className="text-sm text-[#4B5563] leading-relaxed mb-6">
          An unexpected error occurred while loading this page. Please try again.
        </p>
        <button
          type="button"
          onClick={handleRecover}
          className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#0B489A] text-white text-sm font-semibold hover:bg-[#083675] transition-colors"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
