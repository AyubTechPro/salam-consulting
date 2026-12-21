'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  GraduationCap,
  Building2,
  Check,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Send,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import { collectClientTelemetry } from '@/lib/telemetry';

export type PathfinderDestinationOption = {
  id: string;
  name: string;
};

type Track = 'student' | 'partner';
type StudentGoalKey = 'bachelor' | 'master' | 'foundation' | 'scholarship';
type PartnerGoalKey = 'mou' | 'recruitment' | 'delegation' | 'exchange';
type TimelineKey = 'upcoming' | 'nextYear' | 'exploring';

const FALLBACK_CORRIDOR_KEYS = [
  'korea',
  'turkiye',
  'malaysia',
  'china',
  'azerbaijan',
  'uzbekistan',
] as const;

const PARTNER_CORRIDOR_KEYS = [
  'centralAsia',
  'mobility',
  'scholarships',
  'fair',
] as const;

const STUDENT_GOAL_KEYS: StudentGoalKey[] = [
  'bachelor',
  'master',
  'foundation',
  'scholarship',
];

const PARTNER_GOAL_KEYS: PartnerGoalKey[] = [
  'mou',
  'recruitment',
  'delegation',
  'exchange',
];

const TIMELINE_KEYS: TimelineKey[] = ['upcoming', 'nextYear', 'exploring'];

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
  const [track, setTrack] = useState<Track>('student');
  const [corridor, setCorridor] = useState<string>('');
  const [goalKey, setGoalKey] = useState<string>('bachelor');
  const [timelineKey, setTimelineKey] = useState<TimelineKey>('upcoming');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [note, setNote] = useState('');
  const [botTrap, setBotTrap] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Dynamic corridor list for Student track (CMS destinations or localized core 6)
  const studentCorridors: string[] =
    destinations.length > 0
      ? [...destinations.map((d) => d.name), t('corridorFlexible')]
      : [
          ...FALLBACK_CORRIDOR_KEYS.map((key) => tDest(key)),
          t('corridorFlexible'),
        ];

  const partnerCorridors: string[] = PARTNER_CORRIDOR_KEYS.map((key) =>
    t(`partnerCorridors.${key}`)
  );

  const activeCorridorList =
    track === 'student' ? studentCorridors : partnerCorridors;
  const effectiveCorridor = corridor || activeCorridorList[0] || '';

  const goalLabel =
    track === 'student'
      ? t(`studentGoals.${(STUDENT_GOAL_KEYS.includes(goalKey as StudentGoalKey) ? goalKey : 'bachelor') as StudentGoalKey}`)
      : t(`partnerGoals.${(PARTNER_GOAL_KEYS.includes(goalKey as PartnerGoalKey) ? goalKey : 'mou') as PartnerGoalKey}`);

  const timelineLabel = t(`timelines.${timelineKey}`);
  const trackLabel = t(`tracks.${track}.title`);

  // Allow destination cards on /study-abroad (or direct URL links) to pre-select a corridor cleanly
  useEffect(() => {
    const resolveCorridorFromParam = (rawParam: string): string | null => {
      const cleaned = rawParam.trim();
      if (!cleaned) return null;
      const lower = cleaned.toLowerCase();

      // Match known slug keys (korea, turkiye, malaysia, china, azerbaijan, uzbekistan)
      const matchedFallbackKey = FALLBACK_CORRIDOR_KEYS.find(
        (key) => key === lower
      );
      if (matchedFallbackKey) {
        const localized = tDest(matchedFallbackKey);
        const inList = studentCorridors.find(
          (item) => item.toLowerCase() === localized.toLowerCase()
        );
        return inList || localized;
      }

      // Match exact or partial localized/CMS destination name
      const directMatch = studentCorridors.find(
        (item) =>
          item.toLowerCase() === lower || item.toLowerCase().includes(lower)
      );
      return directMatch || cleaned;
    };

    const applyPreselection = (rawParam: string, shouldScroll: boolean) => {
      const resolved = resolveCorridorFromParam(rawParam);
      if (!resolved) return;

      setTrack('student');
      setCorridor(resolved);
      setGoalKey('bachelor');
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

  const handleTrackSwitch = (nextTrack: Track) => {
    setTrack(nextTrack);
    setCorridor(
      nextTrack === 'student'
        ? studentCorridors[0] || ''
        : partnerCorridors[0] || ''
    );
    setGoalKey(nextTrack === 'student' ? 'bachelor' : 'mou');
    setError('');
  };

  const handleRestart = () => {
    setStep(1);
    setTrack('student');
    setCorridor('');
    setGoalKey('bachelor');
    setTimelineKey('upcoming');
    setName('');
    setEmail('');
    setContactHandle('');
    setNote('');
    setBotTrap('');
    setIsSubmitted(false);
    setError('');
  };

  const readinessPoints =
    track === 'student'
      ? [
          t('readinessStudent.r1', { corridor: effectiveCorridor }),
          t('readinessStudent.r2', { goal: goalLabel }),
          t('readinessStudent.r3'),
          t('readinessStudent.r4'),
        ]
      : [
          t('readinessPartner.r1'),
          t('readinessPartner.r2', { goal: goalLabel }),
          t('readinessPartner.r3', { corridor: effectiveCorridor }),
          t('readinessPartner.r4'),
        ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !trimmedEmail.includes('@')) {
      setError(t('errorValidation'));
      return;
    }

    setIsSubmitting(true);
    setError('');

    const trackTag = track === 'student' ? 'Student' : 'B2B MoU';
    const subject = `[Pathfinder · ${trackTag}] ${effectiveCorridor} — ${goalLabel}`.slice(
      0,
      195
    );

    const structuredLines = [
      `Track: ${trackLabel} (${trackTag})`,
      `Focus: ${effectiveCorridor}`,
      `Objective: ${goalLabel}`,
      `Target Timeline: ${timelineLabel}`,
      contactHandle.trim() ? `Phone / Messenger: ${contactHandle.trim()}` : null,
      note.trim() ? `\nClient Note:\n${note.trim()}` : null,
    ].filter(Boolean);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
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

  const isPartner = track === 'partner';

  return (
    <section
      id="pathfinder"
      className="py-16 md:py-24 bg-[#FBFBF9] border-b border-[#E5E5E0]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-10 md:mb-12">
          <h2 className="font-editorial text-[1.9rem] sm:text-[2.4rem] lg:text-[2.75rem] font-semibold leading-[1.15] tracking-[-0.02em] text-[#111827] text-balance">
            {t('sectionTitle')}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-[62ch]">
            {t('sectionSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Main Interactive 3-Step Console */}
          <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-2xl p-5 sm:p-8 shadow-[0_1px_2px_rgba(17,24,39,0.04)] min-w-0">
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
                          ? isPartner
                            ? 'bg-[#FEF8E7] text-[#9A6700] border border-[#F3D999]'
                            : 'bg-[#EEF4FC] text-[#0B489A] border border-[#C7DDF8]'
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

            {/* STEP 1: Audience Track Selection */}
            {step === 1 ? (
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-[#111827] mb-5">
                  {t('step1Title')}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Track A: Student & Family */}
                  <button
                    type="button"
                    aria-pressed={track === 'student'}
                    onClick={() => handleTrackSwitch('student')}
                    className={`text-left p-5 sm:p-6 rounded-xl border transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                      track === 'student'
                        ? 'bg-[#EEF4FC]/70 border-[#0B489A]'
                        : 'bg-[#FBFBF9] border-[#E5E5E0] hover:border-[#CFCFC7] hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="w-10 h-10 rounded-lg bg-white border border-[#C7DDF8] text-[#0B489A] flex items-center justify-center">
                          <GraduationCap className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-[#0B489A] bg-white border border-[#C7DDF8] px-2.5 py-1 rounded-md">
                          {t('tracks.student.badge')}
                        </span>
                      </div>

                      <p className="text-lg font-semibold text-[#111827]">
                        {t('tracks.student.title')}
                      </p>
                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                        {t('tracks.student.description')}
                      </p>
                    </div>

                    <ul className="mt-5 pt-4 border-t border-[#E5E5E0] space-y-2 text-xs sm:text-[13px] text-[#374151]">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#0B489A] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{t('tracks.student.h1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#0B489A] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{t('tracks.student.h2')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#0B489A] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{t('tracks.student.h3')}</span>
                      </li>
                    </ul>
                  </button>

                  {/* Track B: University / Institution B2B MoU */}
                  <button
                    type="button"
                    aria-pressed={track === 'partner'}
                    onClick={() => handleTrackSwitch('partner')}
                    className={`text-left p-5 sm:p-6 rounded-xl border transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A6700] ${
                      track === 'partner'
                        ? 'bg-[#FEF8E7] border-[#9A6700]'
                        : 'bg-[#FBFBF9] border-[#E5E5E0] hover:border-[#F3D999] hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="w-10 h-10 rounded-lg bg-white border border-[#F3D999] text-[#9A6700] flex items-center justify-center">
                          <Building2 className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-[#9A6700] bg-white border border-[#F3D999] px-2.5 py-1 rounded-md">
                          {t('tracks.partner.badge')}
                        </span>
                      </div>

                      <p className="text-lg font-semibold text-[#111827]">
                        {t('tracks.partner.title')}
                      </p>
                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                        {t('tracks.partner.description')}
                      </p>
                    </div>

                    <ul className="mt-5 pt-4 border-t border-[#E5E5E0] space-y-2 text-xs sm:text-[13px] text-[#374151]">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#9A6700] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{t('tracks.partner.h1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#9A6700] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{t('tracks.partner.h2')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#9A6700] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{t('tracks.partner.h3')}</span>
                      </li>
                    </ul>
                  </button>
                </div>

                <div className="mt-7 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (!corridor) {
                        setCorridor(activeCorridorList[0] || '');
                      }
                      setStep(2);
                    }}
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                      isPartner
                        ? 'bg-[#9A6700] hover:bg-[#7A5200] focus-visible:ring-[#9A6700]'
                        : 'bg-[#0B489A] hover:bg-[#083675] focus-visible:ring-[#0B489A]'
                    }`}
                  >
                    <span>{t('nextBtn')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {/* STEP 2: Corridor, Goal & Intake Timeline */}
            {step === 2 ? (
              <div className="space-y-7">
                <h3 className="text-lg sm:text-xl font-semibold text-[#111827]">
                  {t('step2Title')}
                </h3>

                {/* Corridor / Collaboration Focus */}
                <div>
                  <p className="text-sm font-semibold text-[#111827] mb-3">
                    {track === 'student'
                      ? t('corridorPromptStudent')
                      : t('corridorPromptPartner')}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {activeCorridorList.map((option) => {
                      const active = effectiveCorridor === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCorridor(option)}
                          className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                            active
                              ? isPartner
                                ? 'bg-[#FEF8E7] border-[#9A6700] text-[#9A6700] font-semibold'
                                : 'bg-[#EEF4FC] border-[#0B489A] text-[#0B489A] font-semibold'
                              : 'bg-[#FBFBF9] border-[#E5E5E0] text-[#374151] hover:border-[#CFCFC7] hover:bg-white'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Goal Selection */}
                <div>
                  <p className="text-sm font-semibold text-[#111827] mb-3">
                    {track === 'student'
                      ? t('goalPromptStudent')
                      : t('goalPromptPartner')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(track === 'student'
                      ? STUDENT_GOAL_KEYS
                      : PARTNER_GOAL_KEYS
                    ).map((key) => {
                      const active = goalKey === key;
                      const label =
                        track === 'student'
                          ? t(`studentGoals.${key as StudentGoalKey}`)
                          : t(`partnerGoals.${key as PartnerGoalKey}`);
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setGoalKey(key)}
                          className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                            active
                              ? isPartner
                                ? 'bg-[#FEF8E7] border-[#9A6700] text-[#9A6700] font-semibold'
                                : 'bg-[#EEF4FC] border-[#0B489A] text-[#0B489A] font-semibold'
                              : 'bg-[#FBFBF9] border-[#E5E5E0] text-[#374151] hover:border-[#CFCFC7] hover:bg-white'
                          }`}
                        >
                          <span>{label}</span>
                          {active ? (
                            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Timeline Selection */}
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
                              ? isPartner
                                ? 'bg-[#FEF8E7] border-[#9A6700] text-[#9A6700] font-semibold'
                                : 'bg-[#EEF4FC] border-[#0B489A] text-[#0B489A] font-semibold'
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
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                      isPartner
                        ? 'bg-[#9A6700] hover:bg-[#7A5200] focus-visible:ring-[#9A6700]'
                        : 'bg-[#0B489A] hover:bg-[#083675] focus-visible:ring-[#0B489A]'
                    }`}
                  >
                    <span>{t('nextBtn')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {/* STEP 3: Tailored Readiness Checklist & Direct CRM Handoff */}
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
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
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
                    {/* Instant Personalized Readiness Checklist */}
                    <div
                      className={`p-5 sm:p-6 rounded-xl border ${
                        isPartner
                          ? 'bg-[#FEF8E7] border-[#F3D999]'
                          : 'bg-[#EEF4FC]/60 border-[#C7DDF8]'
                      }`}
                    >
                      <h3 className="text-base sm:text-lg font-semibold text-[#111827]">
                        {t('readinessTitle')}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
                        {t('readinessSubtitle', {
                          corridor: effectiveCorridor,
                          goal: goalLabel,
                        })}
                      </p>

                      <ol className="mt-4 space-y-2.5">
                        {readinessPoints.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-sm text-[#1F2937] leading-relaxed"
                          >
                            <span
                              className={`font-mono text-xs font-semibold shrink-0 mt-0.5 tabular-nums ${
                                isPartner ? 'text-[#9A6700]' : 'text-[#0B489A]'
                              }`}
                            >
                              0{idx + 1}
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* 1-Click Structured CRM Handoff Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <h4 className="text-base font-semibold text-[#111827]">
                          {t('handoffTitle')}
                        </h4>
                        <p className="mt-1 text-sm text-[#4B5563]">
                          {t('handoffSubtitle')}
                        </p>
                      </div>

                      {/* Invisible Honeypot Trap */}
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
                          className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-white text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                            isPartner
                              ? 'bg-[#9A6700] hover:bg-[#7A5200] focus-visible:ring-[#9A6700]'
                              : 'bg-[#0B489A] hover:bg-[#083675] focus-visible:ring-[#0B489A]'
                          }`}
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

          {/* Right: Live Advisory Brief Summary Dossier */}
          <aside
            aria-label={t('summaryTitle')}
            className={`lg:col-span-4 rounded-2xl border p-6 min-w-0 ${
              isPartner
                ? 'bg-[#FEF8E7] border-[#F3D999]'
                : 'bg-[#F4F4F1] border-[#E5E5E0]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E5E5E0]">
              <h3 className="text-sm font-semibold text-[#111827]">
                {t('summaryTitle')}
              </h3>
              <span
                className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded ${
                  isPartner
                    ? 'bg-white text-[#9A6700] border border-[#F3D999]'
                    : 'bg-white text-[#0B489A] border border-[#C7DDF8]'
                }`}
              >
                {isPartner ? 'B2B' : 'EDU'}
              </span>
            </div>

            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-[#6B7280]">
                  {t('summaryTrackLabel')}
                </dt>
                <dd className="mt-1 font-semibold text-[#111827]">
                  {trackLabel}
                </dd>
              </div>

              <div className="pt-3 border-t border-[#E5E5E0]/80">
                <dt className="text-xs font-medium text-[#6B7280]">
                  {t('summaryCorridorLabel')}
                </dt>
                <dd className="mt-1 font-semibold text-[#111827]">
                  {step === 1 && !corridor
                    ? t('summaryNotSelected')
                    : effectiveCorridor}
                </dd>
              </div>

              <div className="pt-3 border-t border-[#E5E5E0]/80">
                <dt className="text-xs font-medium text-[#6B7280]">
                  {t('summaryGoalLabel')}
                </dt>
                <dd className="mt-1 font-semibold text-[#111827]">
                  {step === 1 ? t('summaryNotSelected') : goalLabel}
                </dd>
              </div>

              <div className="pt-3 border-t border-[#E5E5E0]/80">
                <dt className="text-xs font-medium text-[#6B7280]">
                  {t('summaryTimelineLabel')}
                </dt>
                <dd className="mt-1 font-semibold text-[#111827] tabular-nums">
                  {step === 1 ? t('summaryNotSelected') : timelineLabel}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
