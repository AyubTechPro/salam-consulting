'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { List, Kanban, Search, X, CheckCircle2, AlertCircle, Download } from 'lucide-react';
import CrmPipeline from '@/components/admin/CrmPipeline';
import KanbanBoard from '@/components/admin/KanbanBoard';
import LeadDetailDrawer from '@/components/admin/LeadDetailDrawer';
import { useLeadsStore } from '@/components/admin/useLeadsStore';
import { PIPELINE_STAGES, buildLeadsCsv, isB2BOrVipLead, type Lead } from '@/lib/crm';

interface LeadsViewSwitcherProps {
  initialLeads: Lead[];
  title: string;
  subtitle: string;
}

type CrmView = 'pipeline' | 'kanban';
type SegmentFilter = 'all' | 'vip' | 'student';

const STORAGE_KEY = 'salam_leads_view';

function subscribeView(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('salam_leads_view_change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('salam_leads_view_change', callback);
  };
}

function getViewSnapshot(): CrmView {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'kanban'
      ? 'kanban'
      : 'pipeline';
  } catch {
    return 'pipeline';
  }
}

function getServerViewSnapshot(): CrmView {
  return 'pipeline';
}

function persistView(next: CrmView) {
  try {
    localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event('salam_leads_view_change'));
  } catch {
    // Ignore storage errors
  }
}

export default function LeadsViewSwitcher({
  initialLeads,
  title,
  subtitle,
}: LeadsViewSwitcherProps) {
  const tLeads = useTranslations('Admin.leads');
  const searchParams = useSearchParams();
  const view = useSyncExternalStore(
    subscribeView,
    getViewSnapshot,
    getServerViewSnapshot
  );

  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState<SegmentFilter>(() =>
    searchParams.get('segment') === 'vip' ? 'vip' : 'all'
  );
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const {
    leads,
    selectedLead,
    setSelectedLeadId,
    updatingStatusId,
    isUpdatingName,
    isSubmittingNote,
    isDeletingLead,
    feedback,
    clearFeedback,
    updateLeadStatus,
    updateLeadName,
    addLeadNote,
    deleteLead,
  } = useLeadsStore(initialLeads);

  // Sync URL params (?lead=<id> or ?view=kanban|table) & Command Palette custom events
  useEffect(() => {
    const viewParam = searchParams.get('view');
    if (viewParam === 'kanban') {
      persistView('kanban');
    } else if (viewParam === 'table' || viewParam === 'pipeline') {
      persistView('pipeline');
    }

    const leadParam = searchParams.get('lead');
    if (leadParam && leads.some((l) => l.id === leadParam)) {
      setSelectedLeadId(leadParam);
    }
  }, [searchParams, leads, setSelectedLeadId]);

  useEffect(() => {
    const onViewEvent = (event: Event) => {
      const custom = event as CustomEvent<{ view?: CrmView }>;
      if (custom.detail?.view === 'kanban' || custom.detail?.view === 'pipeline') {
        persistView(custom.detail.view);
      }
    };

    const onOpenLeadEvent = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id) {
        setSelectedLeadId(custom.detail.id);
      }
    };

    window.addEventListener('salam:crm-view', onViewEvent);
    window.addEventListener('salam:crm-open-lead', onOpenLeadEvent);
    return () => {
      window.removeEventListener('salam:crm-view', onViewEvent);
      window.removeEventListener('salam:crm-open-lead', onOpenLeadEvent);
    };
  }, [setSelectedLeadId]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (segment === 'vip' && !isB2BOrVipLead(lead)) return false;
      if (segment === 'student' && isB2BOrVipLead(lead)) return false;
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        (lead.subject && lead.subject.toLowerCase().includes(q)) ||
        (lead.country && lead.country.toLowerCase().includes(q)) ||
        (lead.city && lead.city.toLowerCase().includes(q))
      );
    });
  }, [leads, search, segment, statusFilter]);

  const handleUpdateStatus = (id: string, nextStatus: string) =>
    updateLeadStatus(id, nextStatus, {
      success: tLeads('statusUpdated'),
      errorPrefix: tLeads('updateError'),
    });

  const handleUpdateName = (id: string, nextName: string) =>
    updateLeadName(id, nextName, {
      success: tLeads('nameUpdated'),
      errorPrefix: tLeads('updateError'),
    });

  const handleAddNote = (id: string, text: string) =>
    addLeadNote(id, text, {
      success: tLeads('noteAdded'),
      errorPrefix: tLeads('updateError'),
    });

  const handleDeleteLead = (id: string) =>
    deleteLead(id, {
      success: tLeads('leadDeleted'),
      errorPrefix: tLeads('updateError'),
    });

  const handleExportCsv = () => {
    const csv = buildLeadsCsv(filteredLeads);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `salam-leads-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E5E5E0]">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827] tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">{subtitle}</p>
        </div>

        {/* Export CSV + Table <-> Kanban Segmented Control */}
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#E5E5E0] bg-white text-xs font-semibold text-[#111827] hover:bg-[#F4F4F1] disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
          >
            <Download className="w-3.5 h-3.5 text-[#0B489A]" aria-hidden="true" />
            <span>{tLeads('exportCsv')}</span>
          </button>

          <div
            role="group"
            aria-label={tLeads('viewSwitcherLabel')}
            className="inline-flex items-center p-0.5 bg-[#F4F4F1] rounded-[6px] border border-[#E5E5E0]"
          >
            <button
              type="button"
              aria-pressed={view === 'pipeline'}
              onClick={() => persistView('pipeline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                view === 'pipeline'
                  ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tLeads('tableView')}</span>
            </button>

            <button
              type="button"
              aria-pressed={view === 'kanban'}
              onClick={() => persistView('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] ${
                view === 'kanban'
                  ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tLeads('kanbanView')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unified Search, Segment & Stage Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tLeads('search')}
              aria-label={tLeads('search')}
              className="w-full pl-9 pr-3 py-2 bg-white border border-[#CFCFC7] rounded-[6px] text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25 transition-colors"
            />
          </div>

          <div
            role="group"
            aria-label={tLeads('segmentFilterLabel')}
            className="inline-flex items-center bg-[#F4F4F1] p-0.5 rounded-[6px] border border-[#E5E5E0] self-start"
          >
            {(
              [
                ['all', tLeads('filterAll')],
                ['vip', tLeads('filterVip')],
                ['student', tLeads('filterStudent')],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={segment === key}
                onClick={() => setSegment(key)}
                className={`px-2.5 py-1.5 rounded-[5px] text-xs font-semibold transition-colors ${
                  segment === key
                    ? key === 'vip'
                      ? 'bg-[#FEF8E7] text-[#9A6700] border border-[#F3D999]'
                      : 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {view === 'pipeline' ? (
            <select
              aria-label={tLeads('filterStatus')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-[#CFCFC7] rounded-[6px] text-xs font-semibold text-[#111827] focus:border-[#0B489A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]/25"
            >
              <option value="all">{tLeads('allStatuses')}</option>
              {PIPELINE_STAGES.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {tLeads(`status.${stage.id}`)}
                </option>
              ))}
            </select>
          ) : null}
        </div>

        <span className="font-mono text-xs font-semibold text-[#6B7280] tabular-nums">
          {tLeads('leadsCount', { count: filteredLeads.length })}
        </span>
      </div>

      {/* Inline Feedback Toast Banner (Optimistic Save / Error Rollback) */}
      {feedback ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`px-3.5 py-2.5 rounded-[8px] border text-xs font-semibold flex items-center justify-between gap-3 ${
            feedback.type === 'error'
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </span>
          <button
            type="button"
            onClick={clearFeedback}
            aria-label={tLeads('dismissNotice')}
            className="p-0.5 rounded hover:bg-black/5 transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Active View consuming Single Canonical State */}
      {view === 'pipeline' ? (
        <CrmPipeline
          leads={filteredLeads}
          updatingStatusId={updatingStatusId}
          onSelectLead={setSelectedLeadId}
          onUpdateStatus={handleUpdateStatus}
        />
      ) : (
        <KanbanBoard
          leads={filteredLeads}
          updatingStatusId={updatingStatusId}
          onSelectLead={setSelectedLeadId}
          onUpdateStatus={handleUpdateStatus}
        />
      )}

      {/* Single Shared Slide-Over Lead Detail Inspector */}
      <LeadDetailDrawer
        lead={selectedLead}
        onClose={() => setSelectedLeadId(null)}
        updatingStatusId={updatingStatusId}
        isUpdatingName={isUpdatingName}
        isSubmittingNote={isSubmittingNote}
        isDeletingLead={isDeletingLead}
        onUpdateStatus={handleUpdateStatus}
        onUpdateName={handleUpdateName}
        onAddNote={handleAddNote}
        onDeleteLead={handleDeleteLead}
      />
    </div>
  );
}
