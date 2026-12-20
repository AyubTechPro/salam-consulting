'use client';

import { useLocale, useTranslations } from 'next-intl';
import {
  Mail,
  Globe,
  Smartphone,
  Monitor,
  ChevronRight,
  MessageSquare,
  Search,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  formatRelativeTime,
  getStageConfig,
  isB2BOrVipLead,
  type Lead,
} from '@/lib/crm';

interface CrmPipelineProps {
  leads: Lead[];
  updatingStatusId: string | null;
  onSelectLead: (id: string) => void;
  onUpdateStatus: (id: string, nextStatus: string) => Promise<boolean>;
}

export default function CrmPipeline({
  leads,
  updatingStatusId,
  onSelectLead,
  onUpdateStatus,
}: CrmPipelineProps) {
  const tLeads = useTranslations('Admin.leads');
  const locale = useLocale();

  return (
    <div className="bg-white rounded-[10px] border border-[#E5E5E0] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-[#E5E5E0] bg-[#F4F4F1] text-xs font-semibold text-[#4B5563]">
              <th className="py-2.5 px-4 w-[30%]">{tLeads('table.client')}</th>
              <th className="py-2.5 px-4 w-[24%]">{tLeads('table.service')}</th>
              <th className="py-2.5 px-4 w-[18%]">{tLeads('table.status')}</th>
              <th className="py-2.5 px-4 w-[16%]">{tLeads('table.telemetry')}</th>
              <th className="py-2.5 px-4 w-[12%] text-right">
                {tLeads('table.date')}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5E5E0] text-sm">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-16 px-4 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-[#6B7280]">
                    <Search className="w-5 h-5 text-[#9CA3AF]" aria-hidden="true" />
                    <p className="text-sm font-medium">
                      {tLeads('noClientsFound')}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              leads.map((lead) => {
                const isVip = isB2BOrVipLead(lead);
                const stage = getStageConfig(lead.status);
                const notesCount = lead.notes?.length ?? 0;

                return (
                  <tr
                    key={lead.id}
                    onClick={() => onSelectLead(lead.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLead(lead.id);
                      }
                    }}
                    tabIndex={0}
                    className={`cursor-pointer transition-colors focus-visible:outline-none focus-visible:bg-[#EEF4FC]/60 ${
                      isVip
                        ? 'bg-[#FEF8E7]/45 hover:bg-[#FEF8E7]'
                        : 'hover:bg-[#FBFBF9]'
                    }`}
                  >
                    {/* Client */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-[6px] flex items-center justify-center text-xs font-semibold shrink-0 border ${
                            isVip
                              ? 'bg-[#FEF8E7] text-[#9A6700] border-[#F3D999]'
                              : 'bg-[#EEF4FC] text-[#0B489A] border-[#C7DDF8]'
                          }`}
                        >
                          {lead.name.charAt(0).toUpperCase()}
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[#111827] truncate">
                              {lead.name}
                            </span>
                            {isVip ? (
                              <span className="shrink-0 px-1.5 py-0.5 rounded-[4px] bg-[#FEF8E7] border border-[#F3D999] text-[#9A6700] text-[10px] font-semibold">
                                {tLeads('b2bBadge')}
                              </span>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-[#6B7280] mt-0.5">
                            <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">{lead.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Subject & Notes indicator */}
                    <td className="py-3 px-4">
                      <p className="text-[13px] font-medium text-[#111827] truncate max-w-[240px]">
                        {lead.subject || lead.message}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#6B7280]">
                        <span className="truncate max-w-[180px]">
                          {lead.message.replace(/\s+/g, ' ')}
                        </span>
                        {notesCount > 0 ? (
                          <span className="inline-flex items-center gap-0.5 font-mono text-[#0B489A] tabular-nums shrink-0">
                            <MessageSquare className="w-3 h-3" aria-hidden="true" />
                            {notesCount}
                          </span>
                        ) : null}
                      </div>
                    </td>

                    {/* Inline Stage Switcher */}
                    <td
                      className="py-3 px-4"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <select
                        aria-label={`${tLeads('table.status')}: ${lead.name}`}
                        value={lead.status}
                        disabled={updatingStatusId === lead.id}
                        onChange={(e) =>
                          onUpdateStatus(lead.id, e.target.value)
                        }
                        className={`px-2.5 py-1 text-xs font-semibold border rounded-[6px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] transition-colors ${stage.badgeClass} ${
                          updatingStatusId === lead.id
                            ? 'opacity-60 cursor-wait'
                            : ''
                        }`}
                      >
                        {PIPELINE_STAGES.map((col) => (
                          <option
                            key={col.id}
                            value={col.id}
                            className="bg-white text-[#111827]"
                          >
                            {tLeads(`status.${col.id}`)}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Location & Device */}
                    <td className="py-3 px-4 text-xs text-[#4B5563]">
                      <div className="flex flex-col gap-0.5">
                        {lead.country && lead.country !== 'Unknown' ? (
                          <span className="inline-flex items-center gap-1 truncate max-w-[140px]">
                            <Globe
                              className="w-3.5 h-3.5 text-[#6B7280] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">{lead.country}</span>
                          </span>
                        ) : (
                          <span className="text-[#9CA3AF]">—</span>
                        )}
                        {lead.device_type ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#6B7280]">
                            {lead.device_type === 'Mobile' ? (
                              <Smartphone className="w-3 h-3 shrink-0" aria-hidden="true" />
                            ) : (
                              <Monitor className="w-3 h-3 shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">
                              {lead.os || lead.device_type}
                            </span>
                          </span>
                        ) : null}
                      </div>
                    </td>

                    {/* Timestamp */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5 text-xs text-[#6B7280] tabular-nums">
                        <span>{formatRelativeTime(lead.created_at, locale)}</span>
                        <ChevronRight className="w-4 h-4 text-[#9CA3AF]" aria-hidden="true" />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
