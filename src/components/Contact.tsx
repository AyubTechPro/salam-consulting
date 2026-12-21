'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import {
  MapPin,
  Mail,
  Send,
  CheckCircle2,
  Clock,
  MessageCircle,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { collectClientTelemetry } from '@/lib/telemetry';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  _botTrap: string;
}

export default function Contact() {
  const t = useTranslations('Contact');
  const locale = useLocale();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
    _botTrap: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          _botTrap: formData._botTrap,
          locale,
          telemetry: collectClientTelemetry(),
        }),
      });

      const resData = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(resData?.error || t('form.errorGeneric'));
      }

      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        _botTrap: '',
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : t('form.errorGeneric');
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="pt-12 pb-16 md:pt-16 md:pb-24 bg-[#FBFBF9] min-h-screen">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 md:mb-16">
          <h1 className="font-editorial text-[2.25rem] sm:text-[3rem] lg:text-[3.5rem] font-semibold leading-[1.1] tracking-[-0.02em] text-[#111827] text-balance">
            {t('title')}
          </h1>
          <p className="mt-4 text-lg text-[#4B5563] leading-relaxed max-w-[60ch]">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Consultation Form */}
          <div className="lg:col-span-7 bg-white border border-[#E5E5E0] rounded-2xl p-6 sm:p-9 shadow-[0_1px_2px_rgba(17,24,39,0.04)] min-w-0">
            {isSubmitted ? (
              <div
                role="status"
                aria-live="polite"
                className="py-10 px-4 text-center flex flex-col items-center"
              >
                <div className="w-14 h-14 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#111827]">
                  {t('form.successTitle')}
                </h2>
                <p className="mt-3 text-[15px] text-[#4B5563] max-w-md leading-relaxed">
                  {t('form.successDescription')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setError('');
                  }}
                  className="mt-8 inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#EEF4FC] text-[#0B489A] text-sm font-semibold hover:bg-[#0B489A] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{t('form.sendAnother')}</span>
                </button>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                {/* Honeypot anti-spam trap */}
                <input
                  type="text"
                  name="_botTrap"
                  value={formData._botTrap}
                  onChange={handleChange}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                {error ? (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm font-medium"
                  >
                    {error}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#111827] mb-1.5"
                    >
                      {t('form.name')}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={t('form.namePlaceholder')}
                      className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-4 py-3 text-[15px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-[#111827] mb-1.5"
                    >
                      {t('form.email')}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      spellCheck={false}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={t('form.emailPlaceholder')}
                      className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-4 py-3 text-[15px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-medium text-[#111827] mb-1.5"
                  >
                    {t('form.subject')}
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    autoComplete="off"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder={t('form.subjectPlaceholder')}
                    className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-4 py-3 text-[15px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[#111827] mb-1.5"
                  >
                    {t('form.message')}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t('form.messagePlaceholder')}
                    className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-4 py-3 text-[15px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#0B489A] text-white text-[15px] font-semibold hover:bg-[#083675] disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
                >
                  {isSubmitting ? (
                    <>
                      <span
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
                        aria-hidden="true"
                      />
                      <span>{t('form.sending')}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{t('form.submit')}</span>
                    </>
                  )}
                </button>

                <p className="pt-4 border-t border-[#ECECE7] text-xs text-[#6B7280] leading-relaxed">
                  {t('studentPortalNote')}
                </p>
              </form>
            )}
          </div>

          {/* Office Details & Direct Channels */}
          <div className="lg:col-span-5 flex flex-col gap-5 min-w-0">
            <div className="bg-white border border-[#E5E5E0] rounded-2xl p-6 space-y-5">
              <div className="pb-5 border-b border-[#E5E5E0] flex flex-col gap-2">
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  {t('factSheetPrompt')}
                </p>
                <Link
                  href="/partners-brief"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B489A] hover:text-[#083675] transition-colors w-fit"
                >
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('factSheetLink')}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#EEF4FC] text-[#0B489A] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xs font-semibold text-[#6B7280]">
                    {t('headquartersLabel')}
                  </h2>
                  <p className="mt-1 text-[15px] font-semibold text-[#111827] leading-snug">
                    {t('headquartersAddressLine1')}
                    <br />
                    {t('headquartersAddressLine2')}
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E5E5E0] flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#F4F4F1] text-[#111827] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xs font-semibold text-[#6B7280]">
                    {t('officeHoursLabel')}
                  </h2>
                  <p className="mt-1 text-[15px] font-semibold text-[#111827] tabular-nums">
                    {t('officeHoursValue')}
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E5E5E0] flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#EEF4FC] text-[#0B489A] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xs font-semibold text-[#6B7280]">
                    {t('emailLabel')}
                  </h2>
                  <a
                    href="mailto:info@salamconsultingedu.com"
                    className="mt-1 inline-flex items-center gap-1 text-[15px] font-semibold text-[#0B489A] hover:text-[#083675] break-all transition-colors"
                  >
                    <span>info@salamconsultingedu.com</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <a
                href="https://wa.me/992940076006"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-[#E5E5E0] hover:border-[#047857] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-lg bg-[#ECFDF5] text-[#047857] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#6B7280]">
                      {t('fastestResponse')}
                    </p>
                    <p className="text-[15px] font-semibold text-[#111827] truncate">
                      {t('startChat')}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />
              </a>

              <a
                href="https://t.me/salamconsultingedu"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-[#E5E5E0] hover:border-[#0B489A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-lg bg-[#EEF4FC] text-[#0B489A] flex items-center justify-center shrink-0">
                    <Send className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#6B7280]">
                      {t('telegramSupport')}
                    </p>
                    <p className="text-[15px] font-semibold text-[#111827] truncate">
                      {t('openTelegram')}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#0B489A] shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="h-[250px] w-full bg-white rounded-2xl border border-[#E5E5E0] overflow-hidden">
              <iframe
                title={t('mapTitle')}
                src="https://maps.google.com/maps?q=Rudaki+Avenue+53,+Dushanbe+734001,+Tajikistan&t=&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
