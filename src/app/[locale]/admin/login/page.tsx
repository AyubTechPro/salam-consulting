'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Lock, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';

const LOCALES = [
  { code: 'tg', label: 'TG' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
] as const;

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useParams();
  const locale = typeof params?.locale === 'string' ? params.locale : 'en';
  const t = useTranslations('Admin.login');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        router.push(`/${locale}/admin`);
        router.refresh();
        return;
      }

      if (res.status === 429) {
        setError(t('errorRateLimit'));
      } else if (res.status === 503) {
        setError(t('errorUnavailable'));
      } else if (res.status === 401 || res.status === 400) {
        setError(t('errorInvalid'));
      } else {
        setError(t('errorGeneric'));
      }
    } catch {
      setError(t('errorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col justify-between bg-[#FBFBF9] px-4 py-6 sm:px-6">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#111827]">
          <span className="w-7 h-7 rounded-[6px] bg-[#0B489A] text-white flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </span>
          <span translate="no">Salam HQ</span>
        </div>

        <div className="flex items-center gap-0.5 bg-[#F4F4F1] p-0.5 rounded-[6px] border border-[#E5E5E0]">
          {LOCALES.map((item) => (
            <Link
              key={item.code}
              href={`/${item.code}/admin/login`}
              className={`px-2 py-1 text-[11px] font-mono font-semibold rounded-[4px] transition-colors ${
                locale === item.code
                  ? 'bg-white text-[#0B489A] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="w-full max-w-md mx-auto my-12 bg-white p-7 sm:p-9 rounded-[10px] border border-[#E5E5E0] shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
        <div className="mb-7">
          <div className="w-11 h-11 bg-[#EEF4FC] border border-[#C7DDF8] text-[#0B489A] rounded-[8px] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold text-[#111827] tracking-tight">
            {t('title')}
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5563]">{t('subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error ? (
            <div
              role="alert"
              aria-live="polite"
              className="p-3 bg-[#FEF2F2] text-[#B91C1C] rounded-[6px] text-sm font-medium border border-[#FECACA]"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-[#111827] mb-1.5"
            >
              {t('passwordLabel')}
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder={t('passwordPlaceholder')}
              className="w-full bg-[#FBFBF9] border border-[#CFCFC7] rounded-[6px] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="w-full bg-[#0B489A] hover:bg-[#083675] text-white rounded-[6px] px-4 py-2.5 text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
          >
            {loading ? (
              <>
                <span
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                  aria-hidden="true"
                />
                <span>{t('submitting')}</span>
              </>
            ) : (
              <>
                <span>{t('submit')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="max-w-5xl w-full mx-auto text-center">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t('backToSite')}</span>
        </Link>
      </div>
    </main>
  );
}
