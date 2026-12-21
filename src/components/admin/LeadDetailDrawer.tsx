'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  X,
  Mail,
  Copy,
  Check,
  Clock,
  Globe,
  Smartphone,
  Monitor,
  Compass,
  AlignLeft,
  MessageSquare,
  Compass as PathfinderIcon,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  formatRelativeTime,
  getStageConfig,
  isB2BOrVipLead,
  parsePathfinderLead,
  type Lead,
} from '@/lib/crm';

interface LeadDetailDrawerProps {
  lead: Lead | null;
  onClose: () => void;
  updatingStatusId: string | null;
  isUpdatingName: boolean;
  isSubmittingNote: boolean;
  isDeletingLead: boolean;
  onUpdateStatus: (id: string, nextStatus: string) => Promise<boolean>;
  onUpdateName: (id: string, nextName: string) => Promise<boolean>;
  onAddNote: (id: string, text: string) => Promise<boolean>;
  onDeleteLead: (id: string) => Promise<boolean>;
}

export default function LeadDetailDrawer({
  lead,
  onClose,
  updatingStatusId,
  isUpdatingName,
  isSubmittingNote,
  isDeletingLead,
  onUpdateStatus,
  onUpdateName,
  onAddNote,
  onDeleteLead,
}: LeadDetailDrawerProps) {
  const t = useTranslations('Admin.kanban');
  const tLeads = useTranslations('Admin.leads');
  const locale = useLocale();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);

  useEffect(() => {
    if (!lead) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isEditingName) {
          setIsEditingName(false);
        } else {
          onClose();
        }
      }
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [lead, isEditingName, onClose]);

  if (!lead) return null;

  const isVip = isB2BOrVipLead(lead);
  const stage = getStageConfig(lead.status);
  const pathfinder = parsePathfinderLead(lead);
  const formattedAbsolute = new Intl.DateTimeFormat(
    locale === 'ru' ? 'ru-RU' : locale === 'tg' ? 'tg-TJ' : 'en-US',
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  ).format(new Date(lead.created_at));

  const commitNameEdit = async () => {
    const trimmed = nameDraft.trim();
    setIsEditingName(false);
    if (!trimmed || trimmed === lead.name) return;
    await onUpdateName(lead.id, trimmed);
  };

  const handleNoteSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!noteDraft.trim() || isSubmittingNote) return;
    const ok = await onAddNote(lead.id, noteDraft);
    if (ok) {
      setNoteDraft('');
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(lead.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lead.name}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <button
        type="button"
        aria-label={tLeads('closeDrawer')}
        onClick={onClose}
        className="fixed inset-0 bg-[#0A192F]/30 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-[580px] h-full bg-white border-l border-[#E5E5E0] shadow-[0_24px_64px_-12px_rgba(10,25,47,0.18)] flex flex-col overscroll-contain">
        {/* Sticky Header */}
        <div className="px-5 py-4 border-b border-[#E5E5E0] flex items-start justify-between gap-3 bg-white shrink-0">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div
              className={`w-10 h-10 rounded-[8px] flex items-center justify-center text-sm font-semibold shrink-0 border ${
                isVip
                  ? 'bg-[#FEF8E7] text-[#9A6700] border-[#F3D999]'
                  : 'bg-[#EEF4FC] text-[#0B489A] border-[#C7DDF8]'
              }`}
            >
              {lead.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {isEditingName ? (
                  <input
                    autoFocus
                    type="text"
                    value={nameDraft}
                    disabled={isUpdatingName}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onBlur={commitNameEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitNameEdit();
                      } else if (e.key === 'Escape') {
                        e.stopPropagation();
                        setIsEditingName(false);
                      }
                    }}
                    className="text-base font-semibold text-[#111827] bg-[#FBFBF9] border border-[#0B489A] rounded-[6px] px-2 py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(lead.name);
                      setIsEditingName(true);
                    }}
                    title={t('clickToEdit')}
                    className="group inline-flex items-center gap-1.5 text-left text-base font-semibold text-[#111827] hover:text-[#0B489A] transition-colors rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
                  >
                    <span className="truncate">{lead.name}</span>
                    <Pencil
                      className="w-3.5 h-3.5 text-[#9CA3AF] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                )}

                <span
                  className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold border ${
                    isVip
                      ? 'bg-[#FEF8E7] text-[#9A6700] border-[#F3D999]'
                      : 'bg-[#EEF4FC] text-[#0B489A] border-[#C7DDF8]'
                  }`}
                >
                  {isVip ? tLeads('b2bBadge') : tLeads('studentBadge')}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${lead.email}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#EEF4FC] border border-[#C7DDF8] text-[#0B489A] text-xs font-medium hover:bg-[#DDEAF9] transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{lead.email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#F4F4F1] border border-[#E5E5E0] text-[#4B5563] hover:text-[#111827] text-xs font-medium transition-colors"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                      <span>{tLeads('copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tLeads('copyEmail')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={tLeads('closeDrawer')}
            className="w-8 h-8 rounded-[6px] border border-[#E5E5E0] bg-white text-[#6B7280] hover:text-[#111827] hover:bg-[#F4F4F1] flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto bg-[#FBFBF9] p-5 space-y-5">
          {/* Pipeline Stage Control */}
          <div className="bg-white p-4 rounded-[10px] border border-[#E5E5E0] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
              <label
                htmlFor="drawer-stage-select"
                className="font-semibold text-[#111827]"
              >
                {t('pipelineStage')}
              </label>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {formattedAbsolute} ({formatRelativeTime(lead.created_at, locale)})
              </span>
            </div>

            <select
              id="drawer-stage-select"
              value={lead.status}
              disabled={updatingStatusId === lead.id}
              onChange={(e) => onUpdateStatus(lead.id, e.target.value)}
              className={`w-full px-3 py-2 text-sm font-semibold border rounded-[6px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] transition-colors ${stage.badgeClass} ${
                updatingStatusId === lead.id ? 'opacity-60 cursor-wait' : ''
              }`}
            >
              {PIPELINE_STAGES.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                  className="bg-white text-[#111827]"
                >
                  {tLeads(`status.${item.id}`)}
                </option>
              ))}
            </select>

            <div className="flex items-center justify-between text-[11px] text-[#6B7280] pt-1">
              <span>{tLeads('leadIdLabel')}</span>
              <code className="font-mono text-[#4B5563]">{lead.id}</code>
            </div>
          </div>

          {/* Structured Pathfinder Intake Brief (when lead came from Pathfinder) */}
          {pathfinder.isPathfinder ? (
            <div
              className={`p-4 rounded-[10px] border ${
                isVip
                  ? 'bg-[#FEF8E7] border-[#F3D999]'
                  : 'bg-[#EEF4FC]/70 border-[#C7DDF8]'
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <PathfinderIcon
                  className={`w-4 h-4 ${
                    isVip ? 'text-[#9A6700]' : 'text-[#0B489A]'
                  }`}
                  aria-hidden="true"
                />
                <h3 className="text-xs font-semibold text-[#111827]">
                  {tLeads('pathfinderBrief')}
                </h3>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {pathfinder.track ? (
                  <div>
                    <dt className="text-[#6B7280]">{tLeads('trackLabel')}</dt>
                    <dd className="font-semibold text-[#111827] mt-0.5">
                      {pathfinder.track}
                    </dd>
                  </div>
                ) : null}
                {pathfinder.focus ? (
                  <div>
                    <dt className="text-[#6B7280]">{tLeads('focusLabel')}</dt>
                    <dd className="font-semibold text-[#111827] mt-0.5">
                      {pathfinder.focus}
                    </dd>
                  </div>
                ) : null}
                {pathfinder.objective ? (
                  <div>
                    <dt className="text-[#6B7280]">
                      {tLeads('objectiveLabel')}
                    </dt>
                    <dd className="font-semibold text-[#111827] mt-0.5">
                      {pathfinder.objective}
                    </dd>
                  </div>
                ) : null}
                {pathfinder.timeline ? (
                  <div>
                    <dt className="text-[#6B7280]">
                      {tLeads('timelineLabel')}
                    </dt>
                    <dd className="font-semibold text-[#111827] mt-0.5 tabular-nums">
                      {pathfinder.timeline}
                    </dd>
                  </div>
                ) : null}
                {pathfinder.contactHandle ? (
                  <div className="sm:col-span-2">
                    <dt className="text-[#6B7280]">
                      {tLeads('contactHandleLabel')}
                    </dt>
                    <dd className="font-mono font-semibold text-[#111827] mt-0.5">
                      {pathfinder.contactHandle}
                    </dd>
                  </div>
                ) : null}
                {pathfinder.clientNote ? (
                  <div className="sm:col-span-2 pt-2 border-t border-[#E5E5E0]/70">
                    <dt className="text-[#6B7280]">
                      {tLeads('clientNoteLabel')}
                    </dt>
                    <dd className="text-[#111827] mt-1 whitespace-pre-wrap leading-relaxed">
                      {pathfinder.clientNote}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : null}

          {/* Original Inquiry Message */}
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E5E5E0] bg-[#F4F4F1] flex items-center gap-2">
              <AlignLeft className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-[#111827]">
                {t('initialRequest')}
              </h3>
            </div>
            <div className="p-4">
              {lead.subject ? (
                <p className="text-sm font-semibold text-[#111827] pb-2.5 mb-2.5 border-b border-[#E5E5E0]">
                  {lead.subject}
                </p>
              ) : null}
              <p className="text-sm text-[#374151] leading-relaxed whitespace-pre-wrap break-words">
                {lead.message}
              </p>
            </div>
          </div>

          {/* Telemetry & Attribution */}
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E5E5E0] bg-[#F4F4F1] flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-[#111827]">
                {t('smartTelemetry')}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5E0]">
              <div className="p-3.5">
                <p className="text-[11px] font-medium text-[#6B7280]">
                  {t('trafficSource')}
                </p>
                <p className="text-sm font-semibold text-[#111827] mt-0.5 truncate">
                  {lead.utm_source || t('directOrganic')}
                </p>
                <p
                  className="text-xs text-[#6B7280] mt-0.5 truncate"
                  title={lead.referrer || undefined}
                >
                  {lead.referrer || t('unknown')}
                </p>
              </div>

              <div className="p-3.5">
                <p className="text-[11px] font-medium text-[#6B7280]">
                  {t('deviceOS')}
                </p>
                <p className="text-sm font-semibold text-[#111827] mt-0.5 flex items-center gap-1.5">
                  {lead.device_type === 'Mobile' ? (
                    <Smartphone className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {lead.device_type === 'Mobile'
                      ? t('mobile')
                      : lead.device_type === 'Desktop'
                        ? t('desktop')
                        : lead.device_type || t('unknown')}{' '}
                    · {lead.os || t('unknownOS')}
                  </span>
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5 truncate">
                  {lead.browser || t('unknownBrowser')}
                </p>
              </div>
            </div>

            <div className="p-3.5 border-t border-[#E5E5E0] bg-[#FBFBF9] flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-[#111827] font-medium">
                <Globe className="w-3.5 h-3.5 text-[#0B489A]" aria-hidden="true" />
                <span>
                  {lead.city && lead.city !== 'Unknown' ? `${lead.city}, ` : ''}
                  {lead.country && lead.country !== 'Unknown'
                    ? lead.country
                    : t('unknownLocation')}
                </span>
              </div>
              {lead.ip_address ? (
                <span className="font-mono text-xs text-[#6B7280] tabular-nums">
                  {t('ip')}: {lead.ip_address}
                </span>
              ) : null}
            </div>
          </div>

          {/* Persistent Advisor Notes Timeline */}
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E5E5E0] bg-[#F4F4F1] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare
                  className="w-3.5 h-3.5 text-[#6B7280]"
                  aria-hidden="true"
                />
                <h3 className="text-xs font-semibold text-[#111827]">
                  {t('activityAndNotes')}
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[#6B7280] tabular-nums">
                {lead.notes?.length ?? 0}
              </span>
            </div>

            <div className="p-4 space-y-3 max-h-[260px] overflow-y-auto bg-[#FBFBF9]">
              {!lead.notes || lead.notes.length === 0 ? (
                <p className="text-xs text-[#6B7280] text-center py-4">
                  {t('noNotesYet')}
                </p>
              ) : (
                lead.notes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-white p-3 rounded-[8px] border border-[#E5E5E0]"
                  >
                    <p className="text-sm text-[#111827] whitespace-pre-wrap leading-relaxed break-words">
                      {note.text}
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] text-[#6B7280] tabular-nums">
                      {formatRelativeTime(note.created_at, locale)}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleNoteSubmit}
              className="p-3.5 border-t border-[#E5E5E0] bg-white space-y-2.5"
            >
              <label htmlFor="drawer-note-input" className="sr-only">
                {t('addNote')}
              </label>
              <textarea
                id="drawer-note-input"
                rows={2}
                value={noteDraft}
                disabled={isSubmittingNote}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleNoteSubmit();
                  }
                }}
                placeholder={t('typeNotePlaceholder')}
                className="w-full text-sm text-[#111827] bg-[#FBFBF9] border border-[#CFCFC7] rounded-[6px] px-3 py-2 placeholder:text-[#6B7280] focus:bg-white focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 resize-none transition-colors"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6B7280]">
                  {t('markdownSupported')}
                </span>
                <button
                  type="submit"
                  disabled={!noteDraft.trim() || isSubmittingNote}
                  className="px-3.5 py-1.5 rounded-[6px] bg-[#0B489A] hover:bg-[#083675] text-white text-xs font-semibold disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
                >
                  {isSubmittingNote ? t('savingNote') : t('saveNote')}
                </button>
              </div>
            </form>
          </div>

          {/* Safe Inline-Confirm Delete Lead */}
          <div className="bg-white rounded-[10px] border border-[#E5E5E0] p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#6B7280]">
              {confirmDeleteLeadId === lead.id
                ? tLeads('confirmDeleteLead')
                : tLeads('deleteLeadHint')}
            </span>

            {confirmDeleteLeadId === lead.id ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isDeletingLead}
                  onClick={() => setConfirmDeleteLeadId(null)}
                  className="px-3 py-1.5 rounded-[6px] text-xs font-semibold text-[#4B5563] hover:bg-[#F4F4F1] transition-colors"
                >
                  {tLeads('cancelDelete')}
                </button>
                <button
                  type="button"
                  disabled={isDeletingLead}
                  onClick={async () => {
                    const ok = await onDeleteLead(lead.id);
                    if (ok) {
                      setConfirmDeleteLeadId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isDeletingLead ? tLeads('deletingLead') : tLeads('confirmDeleteAction')}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeleteLeadId(lead.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tLeads('deleteLead')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
