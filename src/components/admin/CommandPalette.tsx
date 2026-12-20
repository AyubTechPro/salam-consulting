'use client';

import { useCallback, useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { useRouter, useParams, usePathname } from 'next/navigation';
import {
  Search,
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  ExternalLink,
  List,
  Kanban,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { isB2BOrVipLead, type Lead } from '@/lib/crm';

export function CommandPalette({
  isDatabaseConfigured = true,
}: {
  isDatabaseConfigured?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [hasLoadedLeads, setHasLoadedLeads] = useState(false);

  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const locale = typeof params?.locale === 'string' ? params.locale : 'en';
  const t = useTranslations('Admin.command');
  const tLeads = useTranslations('Admin.leads');

  const loadLeadsIfNeeded = useCallback(() => {
    if (!isDatabaseConfigured || hasLoadedLeads || loadingLeads) return;
    setLoadingLeads(true);

    fetch('/api/admin/leads')
      .then((res) => (res.ok ? res.json() : { leads: [] }))
      .then((data: { leads?: Lead[] }) => {
        setLeads(Array.isArray(data.leads) ? data.leads.slice(0, 30) : []);
        setHasLoadedLeads(true);
      })
      .catch(() => {
        setHasLoadedLeads(true);
      })
      .finally(() => {
        setLoadingLeads(false);
      });
  }, [isDatabaseConfigured, hasLoadedLeads, loadingLeads]);

  const togglePalette = useCallback(() => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        loadLeadsIfNeeded();
      }
      return next;
    });
  }, [loadLeadsIfNeeded]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        togglePalette();
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, togglePalette]);

  const runCommand = (action: () => void) => {
    setOpen(false);
    action();
  };

  const switchCrmView = (nextView: 'pipeline' | 'kanban') => {
    if (pathname.endsWith('/admin/leads')) {
      window.dispatchEvent(
        new CustomEvent('salam:crm-view', { detail: { view: nextView } })
      );
    } else {
      router.push(
        `/${locale}/admin/leads?view=${nextView === 'kanban' ? 'kanban' : 'table'}`
      );
    }
  };

  const openLead = (leadId: string) => {
    if (pathname.endsWith('/admin/leads')) {
      window.dispatchEvent(
        new CustomEvent('salam:crm-open-lead', { detail: { id: leadId } })
      );
    } else {
      router.push(`/${locale}/admin/leads?lead=${leadId}`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={togglePalette}
        aria-label={t('search')}
        className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center gap-2 sm:px-3 sm:py-1.5 bg-[#F4F4F1] hover:bg-[#ECECE7] text-[#4B5563] rounded-[6px] text-xs sm:text-sm transition-colors border border-[#E5E5E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
      >
        <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span className="hidden sm:inline">{t('search')}</span>
        <kbd className="hidden sm:inline-block font-mono text-[10px] font-semibold bg-white text-[#4B5563] px-1.5 py-0.5 rounded-[4px] border border-[#E5E5E0] ml-4">
          ⌘K
        </kbd>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('search')}
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
        >
          <button
            type="button"
            aria-label={t('closePalette')}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-[#0A192F]/30 backdrop-blur-[2px]"
          />

          <Command className="relative z-10 w-full max-w-xl bg-white rounded-[10px] shadow-[0_24px_64px_-12px_rgba(10,25,47,0.22)] overflow-hidden border border-[#E5E5E0] flex flex-col">
            <div
              className="flex items-center border-b border-[#E5E5E0] px-3.5"
              cmdk-input-wrapper=""
            >
              <Search
                className="w-4 h-4 text-[#6B7280] mr-2.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <Command.Input
                autoFocus
                placeholder={t('typeCommand')}
                className="flex-1 bg-transparent border-0 py-3 outline-none text-[#111827] placeholder:text-[#6B7280] text-sm"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('closePalette')}
                className="p-1 text-[#6B7280] hover:text-[#111827] rounded"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <Command.List className="max-h-[360px] overflow-y-auto p-2 overscroll-contain">
              <Command.Empty className="py-8 px-4 text-center text-sm text-[#6B7280]">
                {loadingLeads ? t('loadingLeads') : t('noResults')}
              </Command.Empty>

              <Command.Group
                heading={t('navigation')}
                className="px-2 py-1 text-[11px] font-semibold text-[#6B7280]"
              >
                <Command.Item
                  value={`dashboard ${t('dashboard')}`}
                  onSelect={() =>
                    runCommand(() => router.push(`/${locale}/admin`))
                  }
                  className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                  <span>{t('dashboard')}</span>
                </Command.Item>

                <Command.Item
                  value={`leads crm ${t('leads')}`}
                  onSelect={() =>
                    runCommand(() => router.push(`/${locale}/admin/leads`))
                  }
                  className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                >
                  <Users className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                  <span>{t('leads')}</span>
                </Command.Item>

                <Command.Item
                  value={`content cms ${t('content')}`}
                  onSelect={() =>
                    runCommand(() => router.push(`/${locale}/admin/content`))
                  }
                  className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                >
                  <FileText className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                  <span>{t('content')}</span>
                </Command.Item>

                <Command.Item
                  value={`settings ${t('settings')}`}
                  onSelect={() =>
                    runCommand(() => router.push(`/${locale}/admin/settings`))
                  }
                  className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                >
                  <Settings className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                  <span>{t('settings')}</span>
                </Command.Item>

                <Command.Item
                  value={`public site home ${t('openPublicSite')}`}
                  onSelect={() => runCommand(() => router.push(`/${locale}`))}
                  className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                >
                  <ExternalLink className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                  <span>{t('openPublicSite')}</span>
                </Command.Item>
              </Command.Group>

              <Command.Group
                heading={t('quickActions')}
                className="px-2 py-1 mt-1 text-[11px] font-semibold text-[#6B7280] border-t border-[#E5E5E0]"
              >
                <Command.Item
                  value={`table view pipeline ${t('viewTable')}`}
                  onSelect={() => runCommand(() => switchCrmView('pipeline'))}
                  className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                >
                  <List className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                  <span>{t('viewTable')}</span>
                </Command.Item>

                <Command.Item
                  value={`kanban board pipeline ${t('viewKanban')}`}
                  onSelect={() => runCommand(() => switchCrmView('kanban'))}
                  className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                >
                  <Kanban className="w-4 h-4 text-[#6B7280]" aria-hidden="true" />
                  <span>{t('viewKanban')}</span>
                </Command.Item>
              </Command.Group>

              {leads.length > 0 ? (
                <Command.Group
                  heading={t('recentLeadsGroup')}
                  className="px-2 py-1 mt-1 text-[11px] font-semibold text-[#6B7280] border-t border-[#E5E5E0]"
                >
                  {leads.map((lead) => {
                    const isVip = isB2BOrVipLead(lead);
                    return (
                      <Command.Item
                        key={lead.id}
                        value={`${lead.name} ${lead.email} ${lead.subject || ''} ${lead.country || ''}`}
                        onSelect={() => runCommand(() => openLead(lead.id))}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 text-sm text-[#111827] rounded-[6px] cursor-pointer data-[selected=true]:bg-[#EEF4FC] data-[selected=true]:text-[#0B489A]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {isVip ? (
                            <ShieldCheck
                              className="w-4 h-4 text-[#9A6700] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Users
                              className="w-4 h-4 text-[#6B7280] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-medium truncate">{lead.name}</p>
                            <p className="text-xs text-[#6B7280] truncate">
                              {lead.email}
                              {lead.subject ? ` · ${lead.subject}` : ''}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-medium text-[#6B7280]">
                          {tLeads(`status.${lead.status}`)}
                        </span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>
              ) : null}
            </Command.List>

            <div className="px-3.5 py-2 border-t border-[#E5E5E0] bg-[#F4F4F1] flex items-center justify-between text-[11px] text-[#6B7280]">
              <span className="font-mono">↑↓ · Enter</span>
              <span className="font-mono">{t('shortcutHint')}</span>
            </div>
          </Command>
        </div>
      ) : null}
    </>
  );
}
