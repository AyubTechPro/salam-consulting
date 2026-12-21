'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Send,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { collectClientTelemetry } from '@/lib/telemetry';

export type PathfinderDestinationOption = {
  id: string;
  name: string;
};

type ModelKey = 'mou' | 'recruitment' | 'delegation' | 'exchange';
type ScopeKey =
  | 'undergraduate'
  | 'postgraduate'
  | 'languageTrack'
  | 'scholarshipCoop';
type TimelineKey = 'upcoming' | 'nextYear' | 'exploring';

const FALLBACK_CORRIDOR_KEYS = [
  'korea',
  'turkiye',
  'malaysia',
  'china',
  'azerbaijan',
  'uzbekistan',
] as const;

const MODEL_KEYS: readonly ModelKey[] = [
  'mou',
  'recruitment',
  'delegation',
  'exchange',
];

const SCOPE_KEYS: readonly ScopeKey[] = [
  'undergraduate',
  'postgraduate',
  'languageTrack',
  'scholarshipCoop',
];

const TIMELINE_KEYS: readonly TimelineKey[] = [
  'upcoming',
  'nextYear',
  'exploring',
];

export default function Pathfinder({
  destinations = [],
}: {
  destinations?: PathfinderDestinationOption[];
}) {
  const t = useTranslations('Pathfinder');
  const tDest = useTranslations('Destinations');
  const tFooter = useTranslations('Footer');
  const locale = useLocale();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [modelKey, setModelKey] = useState<ModelKey>('mou');
  const [corridor, setCorridor] = useState<string>('');
  const [scopeKey, setScopeKey] = useState<ScopeKey>('undergraduate');
  const [timelineKey, setTimelineKey] = useState<TimelineKey>('upcoming');

  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [note, setNote] = useState('');
  const [botTrap, setBotTrap] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const corridorOptions: string[] =
    destinations.length > 0
      ? [...destinations.map((d) => d.name), t('corridorFlexible')]
      : [
          ...FALLBACK_CORRIDOR_KEYS.map((key) => tDest(key)),
          t('corridorFlexible'),
        ];

  const effectiveCorridor = corridor || corridorOptions[0] || '';
  const modelLabel = t(`models.${modelKey}.title`);
  const scopeLabel = t(`scopes.${scopeKey}`);
  const timelineLabel = t(`timelines.${timelineKey}`);

  useEffect(() => {
    const resolveCorridorFromParam = (rawParam: string): string | null => {
      const cleaned = rawParam.trim();
      if (!cleaned) return null;
      const lower = cleaned.toLowerCase();

      const matchedFallbackKey = FALLBACK_CORRIDOR_KEYS.find(
        (key) => key === lower
      );
      if (matchedFallbackKey) {
        const localized = tDest(matchedFallbackKey);
        const inList = corridorOptions.find(
          (item) => item.toLowerCase() === localized.toLowerCase()
        );
        return inList || localized;
      }

      const directMatch = corridorOptions.find(
        (item) =>
          item.toLowerCase() === lower || item.toLowerCase().includes(lower)
      );
      return directMatch || cleaned;
    };

    const applyPreselection = (rawParam: string, shouldScroll: boolean) => {
      const resolved = resolveCorridorFromParam(rawParam);
      if (!resolved) return;

      setCorridor(resolved);
      setStep(2);
      setIsSubmitted(false);
      setError('');

      if (shouldScroll) {
        window.requestAnimationFrame(() => {
          document
            .getElementById('pathfinder')
            ?.scrollIntoView({ behavior: 'smooth' });
        });
      }
    };

    const checkLocationForDestination = () => {
      const searchParams = new URLSearchParams(window.location.search);
      let destParam = searchParams.get('destination');

      if (!destParam && window.location.hash.includes('?')) {
        const hashQuery = window.location.hash.split('?')[1] || '';
        destParam = new URLSearchParams(hashQuery).get('destination');
      }

      if (destParam) {
        applyPreselection(destParam, true);
      }
    };

    checkLocationForDestination();

    const onExternalSelect = (event: Event) => {
      const custom = event as CustomEvent<{ corridor?: string }>;
      if (custom.detail?.corridor) {
        applyPreselection(custom.detail.corridor, false);
      }
    };

    window.addEventListener('salam:pathfinder-select', onExternalSelect);
    window.addEventListener('hashchange', checkLocationForDestination);
    return () => {
      window.removeEventListener('salam:pathfinder-select', onExternalSelect);
      window.removeEventListener('hashchange', checkLocationForDestination);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const handleRestart = () => {
    setStep(1);
    setModelKey('mou');
    setCorridor('');
    setScopeKey('undergraduate');
    setTimelineKey('upcoming');
    setName('');
    setInstitution('');
    setEmail('');
    setContactHandle('');
    setNote('');
    setBotTrap('');
    setIsSubmitted(false);
    setError('');
  };

  const readinessPoints = [
    t('readiness.r1'),
    t('readiness.r2', { model: modelLabel }),
    t('readiness.r3', { corridor: effectiveCorridor }),
    t('readiness.r4'),
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedInstitution = institution.trim();

    if (!trimmedName || !trimmedEmail || !trimmedEmail.includes('@')) {
      setError(t('errorValidation'));
      return;
    }

    setIsSubmitting(true);
    setError('');

    const subject = `[Pathfinder · B2B MoU] ${
      trimmedInstitution ? `${trimmedInstitution}: ` : ''
    }${effectiveCorridor} (${modelLabel})`.slice(0, 195);

    const structuredLines = [
      `Track: ${modelLabel} (B2B MoU)`,
      `Focus: ${effectiveCorridor}`,
      `Objective: ${scopeLabel}`,
      `Target Timeline: ${timelineLabel}`,
      trimmedInstitution ? `Institution: ${trimmedInstitution}` : null,
      contactHandle.trim()
        ? `Phone / Messenger: ${contactHandle.trim()}`
        : null,
      note.trim() ? `\nClient Note:\n${note.trim()}` : null,
    ].filter(Boolean);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedInstitution
            ? `${trimmedName} (${trimmedInstitution})`.slice(0, 118)
            : trimmedName,
          email: trimmedEmail,
          subject,
          message: structuredLines.join('\n'),
          locale,
          _botTrap: botTrap,
          telemetry: collectClientTelemetry(),
        }),
      });

      const resData = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(resData?.error || t('errorGeneric'));
      }

      setIsSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message ? err.message : t('errorGeneric');
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="pathfinder"
      className="py-16 md:py-24 bg-[#FBFBF9] border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-10 md:mb-12">
          <h2 className="font-editorial text-[1.9rem] sm:text-[2.35rem] lg:text-[2.65rem] font-semibold leading-[1.14] tracking-[-0.02em] text-[#111827] text-balance">
            {t('sectionTitle')}
          </h2>
          <p className="mt-3 text-base sm:text-[1.0625rem] text-[#4B5563] leading-relaxed max-w-[60ch]">
            {t('sectionSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Main Interactive 3-Step B2B Console */}
          <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-5 sm:p-8 min-w-0">
            {/* Step Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E5E5E0]">
              <div className="flex items-center gap-2">
                {([1, 2, 3] as const).map((s) => {
                  const isCurrent = step === s;
                  const isCompleted = step > s || isSubmitted;
                  const canJump = s < step && !isSubmitted;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!canJump}
                      onClick={() => {
                        if (canJump) setStep(s);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                        isCurrent
                          ? 'bg-[#EEF4FC] text-[#0B489A] border border-[#C7DDF8]'
                          : isCompleted
                            ? 'bg-[#F4F4F1] text-[#111827] border border-[#E5E5E0] hover:bg-[#ECECE7] cursor-pointer'
                            : 'bg-white text-[#6B7280] border border-[#E5E5E0] cursor-default'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : null}
                      <span>0{s}</span>
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-xs font-medium text-[#6B7280] tabular-nums">
                {t('stepIndicator', { current: step, total: 3 })}
              </span>
            </div>

            {/* STEP 1: B2B Engagement Model */}
            {step === 1 ? (
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-[#111827] mb-5">
                  {t('step1Title')}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {MODEL_KEYS.map((key) => {
                    const active = modelKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setModelKey(key);
                          setError('');
                        }}
                        className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                          active
                            ? 'bg-[#EEF4FC]/70 border-[#0B489A]'
                            : 'bg-[#FBFBF9] border-[#E5E5E0] hover:border-[#CFCFC7] hover:bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-base font-semibold text-[#111827] leading-snug">
                              {t(`models.${key}.title`)}
                            </p>
                            {active ? (
                              <Check
                                className="w-4 h-4 text-[#0B489A] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>
                          <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                            {t(`models.${key}.description`)}
                          </p>
                        </div>

                        <ul className="mt-4 pt-3.5 border-t border-[#E5E5E0] space-y-1.5 text-xs text-[#374151]">
                          <li>{t(`models.${key}.h1`)}</li>
                          <li>{t(`models.${key}.h2`)}</li>
                          <li>{t(`models.${key}.h3`)}</li>
                        </ul>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (!corridor) {
                        setCorridor(corridorOptions[0] || '');
                      }
                      setStep(2);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B489A] hover:bg-[#083675] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
                  >
                    <span>{t('nextBtn')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {/* STEP 2: Corridor, Scope & Intake Window */}
            {step === 2 ? (
              <div className="space-y-7">
                <h3 className="text-lg sm:text-xl font-semibold text-[#111827]">
                  {t('step2Title')}
                </h3>

                <div>
                  <p className="text-sm font-semibold text-[#111827] mb-3">
                    {t('corridorPrompt')}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {corridorOptions.map((option) => {
                      const active = effectiveCorridor === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCorridor(option)}
                          className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                            active
                              ? 'bg-[#EEF4FC] border-[#0B489A] text-[#0B489A] font-semibold'
                              : 'bg-[#FBFBF9] border-[#E5E5E0] text-[#374151] hover:border-[#CFCFC7] hover:bg-white'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#111827] mb-3">
                    {t('scopePrompt')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SCOPE_KEYS.map((key) => {
                      const active = scopeKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setScopeKey(key)}
                          className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                            active
                              ? 'bg-[#EEF4FC] border-[#0B489A] text-[#0B489A] font-semibold'
                              : 'bg-[#FBFBF9] border-[#E5E5E0] text-[#374151] hover:border-[#CFCFC7] hover:bg-white'
                          }`}
                        >
                          <span>{t(`scopes.${key}`)}</span>
                          {active ? (
                            <Check
                              className="w-4 h-4 shrink-0"
                              aria-hidden="true"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#111827] mb-3">
                    {t('timelinePrompt')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {TIMELINE_KEYS.map((key) => {
                      const active = timelineKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTimelineKey(key)}
                          className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                            active
                              ? 'bg-[#EEF4FC] border-[#0B489A] text-[#0B489A] font-semibold'
                              : 'bg-[#FBFBF9] border-[#E5E5E0] text-[#374151] hover:border-[#CFCFC7] hover:bg-white'
                          }`}
                        >
                          {t(`timelines.${key}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#CFCFC7] bg-white text-sm font-semibold text-[#374151] hover:bg-[#F4F4F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t('backBtn')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B489A] hover:bg-[#083675] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
                  >
                    <span>{t('nextBtn')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {/* STEP 3: Onboarding Checklist & Executive Handoff */}
            {step === 3 ? (
              <div>
                {isSubmitted ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="py-8 px-2 sm:px-4 text-center flex flex-col items-center"
                  >
                    <div className="w-14 h-14 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center mb-5">
                      <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#111827]">
                      {t('successTitle')}
                    </h3>
                    <p className="mt-3 text-[15px] text-[#4B5563] max-w-md leading-relaxed">
                      {t('successDescription')}
                    </p>

                    <div className="mt-7 pt-6 border-t border-[#E5E5E0] w-full max-w-md flex flex-col items-center gap-3">
                      <p className="text-xs font-medium text-[#6B7280]">
                        {t('successDirectPrompt')}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <a
                          href="https://wa.me/992940076006"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-sm font-semibold hover:bg-[#047857] hover:text-white transition-colors"
                        >
                          <MessageCircle
                            className="w-4 h-4"
                            aria-hidden="true"
                          />
                          <span>{tFooter('whatsappUs')}</span>
                        </a>
                        <a
                          href="https://t.me/salamconsultingedu"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#EEF4FC] border border-[#C7DDF8] text-[#0B489A] text-sm font-semibold hover:bg-[#0B489A] hover:text-white transition-colors"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>{tFooter('telegramSupport')}</span>
                        </a>
                      </div>

                      <button
                        type="button"
                        onClick={handleRestart}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#111827] transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('restartBtn')}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-7">
                    <div className="p-5 sm:p-6 rounded-xl bg-[#FBFBF9] border border-[#E5E5E0]">
                      <h3 className="text-base sm:text-lg font-semibold text-[#111827]">
                        {t('readinessTitle')}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
                        {t('readinessSubtitle', {
                          corridor: effectiveCorridor,
                          model: modelLabel,
                        })}
                      </p>

                      <ol className="mt-4 space-y-2.5">
                        {readinessPoints.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-sm text-[#1F2937] leading-relaxed"
                          >
                            <span className="font-mono text-xs font-semibold text-[#0B489A] shrink-0 mt-0.5 tabular-nums">
                              0{idx + 1}
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <h4 className="text-base font-semibold text-[#111827]">
                          {t('handoffTitle')}
                        </h4>
                        <p className="mt-1 text-sm text-[#4B5563]">
                          {t('handoffSubtitle')}
                        </p>
                      </div>

                      <input
                        type="text"
                        name="_botTrap"
                        value={botTrap}
                        onChange={(e) => setBotTrap(e.target.value)}
                        className="hidden"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                      />

                      {error ? (
                        <div
                          role="alert"
                          aria-live="polite"
                          className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm font-medium"
                        >
                          {error}
                        </div>
                      ) : null}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="pf-name"
                            className="block text-sm font-medium text-[#111827] mb-1.5"
                          >
                            {t('form.nameLabel')}
                          </label>
                          <input
                            id="pf-name"
                            name="name"
                            type="text"
                            required
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('form.namePlaceholder')}
                            className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="pf-institution"
                            className="block text-sm font-medium text-[#111827] mb-1.5"
                          >
                            {t('form.institutionLabel')}
                          </label>
                          <input
                            id="pf-institution"
                            name="institution"
                            type="text"
                            autoComplete="organization"
                            value={institution}
                            onChange={(e) => setInstitution(e.target.value)}
                            placeholder={t('form.institutionPlaceholder')}
                            className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="pf-email"
                            className="block text-sm font-medium text-[#111827] mb-1.5"
                          >
                            {t('form.emailLabel')}
                          </label>
                          <input
                            id="pf-email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            spellCheck={false}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('form.emailPlaceholder')}
                            className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="pf-handle"
                            className="block text-sm font-medium text-[#111827] mb-1.5"
                          >
                            {t('form.contactHandleLabel')}
                          </label>
                          <input
                            id="pf-handle"
                            name="contactHandle"
                            type="text"
                            autoComplete="tel"
                            value={contactHandle}
                            onChange={(e) => setContactHandle(e.target.value)}
                            placeholder={t('form.contactHandlePlaceholder')}
                            className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="pf-note"
                          className="block text-sm font-medium text-[#111827] mb-1.5"
                        >
                          {t('form.noteLabel')}
                        </label>
                        <textarea
                          id="pf-note"
                          name="note"
                          rows={3}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder={t('form.notePlaceholder')}
                          className="w-full rounded-lg border border-[#CFCFC7] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors resize-y"
                        />
                      </div>

                      <p className="text-xs text-[#6B7280]">
                        {t('form.privacyNote')}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#CFCFC7] bg-white text-sm font-semibold text-[#374151] hover:bg-[#F4F4F1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
                        >
                          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          <span>{t('backBtn')}</span>
                        </button>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          aria-busy={isSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0B489A] hover:bg-[#083675] text-white text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] focus-visible:ring-offset-2"
                        >
                          {isSubmitting ? (
                            <>
                              <span
                                className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
                                aria-hidden="true"
                              />
                              <span>{t('submittingBtn')}</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4" aria-hidden="true" />
                              <span>{t('submitBtn')}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* Right: Clean Hairline-Ruled Brief Summary & Polite Student Route */}
          <div className="lg:col-span-4 flex flex-col gap-6 min-w-0">
            <aside
              aria-label={t('summaryTitle')}
              className="rounded-2xl border border-[#E5E5E0] bg-white p-6"
            >
              <h3 className="text-sm font-semibold text-[#111827] pb-4 border-b border-[#111827]">
                {t('summaryTitle')}
              </h3>

              <dl className="divide-y divide-[#E5E5E0] text-sm">
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#6B7280]">
                    {t('summaryModelLabel')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#111827]">
                    {modelLabel}
                  </dd>
                </div>

                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#6B7280]">
                    {t('summaryCorridorLabel')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#111827]">
                    {step === 1 && !corridor
                      ? t('summaryNotSelected')
                      : effectiveCorridor}
                  </dd>
                </div>

                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#6B7280]">
                    {t('summaryScopeLabel')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#111827]">
                    {step === 1 ? t('summaryNotSelected') : scopeLabel}
                  </dd>
                </div>

                <div className="pt-3.5">
                  <dt className="text-xs font-medium text-[#6B7280]">
                    {t('summaryTimelineLabel')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#111827] tabular-nums">
                    {step === 1 ? t('summaryNotSelected') : timelineLabel}
                  </dd>
                </div>
              </dl>
            </aside>

            {/* Secondary Notice for Individual Student & Family Inquiries */}
            <div className="pt-5 border-t border-[#E5E5E0]">
              <p className="text-sm font-semibold text-[#111827]">
                {t('studentNoticeTitle')}
              </p>
              <p className="mt-1.5 text-xs text-[#4B5563] leading-relaxed">
                {t('studentNoticeDesc')}
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B489A] hover:text-[#083675] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded"
              >
                <span>{t('studentNoticeLink')}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
