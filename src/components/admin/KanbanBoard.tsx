'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Clock,
  Globe,
  Smartphone,
  Monitor,
  MessageSquare,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  formatRelativeTime,
  isB2BOrVipLead,
  type Lead,
} from '@/lib/crm';

export type { Lead };

interface KanbanBoardProps {
  leads: Lead[];
  updatingStatusId: string | null;
  onSelectLead: (id: string) => void;
  onUpdateStatus: (id: string, nextStatus: string) => Promise<boolean>;
}

export default function KanbanBoard({
  leads,
  updatingStatusId,
  onSelectLead,
  onUpdateStatus,
}: KanbanBoardProps) {
  const tLeads = useTranslations('Admin.leads');
  const locale = useLocale();
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedLeadId(leadId);
  };

  const handleDragEnd = () => {
    setDraggedLeadId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent, colId: string) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    if (dragOverColumn === colId) {
      setDragOverColumn(null);
    }
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    setDragOverColumn(null);
    const leadId = e.dataTransfer.getData('text/plain') || draggedLeadId;
    setDraggedLeadId(null);
    if (!leadId) return;
    await onUpdateStatus(leadId, targetStatus);
  };

  return (
    <div className="flex gap-3.5 overflow-x-auto pb-4 min-h-[calc(100vh-250px)] custom-scrollbar">
      {PIPELINE_STAGES.map((stage) => {
        const colLeads = leads.filter((l) => l.status === stage.id);
        const isOver = dragOverColumn === stage.id;

        return (
          <section
            key={stage.id}
            aria-label={tLeads(`status.${stage.id}`)}
            onDragOver={(e) => handleDragOver(e, stage.id)}
            onDragLeave={(e) => handleDragLeave(e, stage.id)}
            onDrop={(e) => handleDrop(e, stage.id)}
            className={`shrink-0 w-[292px] flex flex-col rounded-[10px] border transition-colors ${
              isOver
                ? 'bg-[#EEF4FC]/50 border-[#0B489A]'
                : 'bg-[#F4F4F1] border-[#E5E5E0]'
            }`}
          >
            {/* Column Header */}
            <div className="px-3 py-2.5 border-b border-[#E5E5E0] flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] text-xs font-semibold border ${stage.badgeClass}`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: stage.dotColor }}
                  aria-hidden="true"
                />
                {tLeads(`status.${stage.id}`)}
              </span>
              <span className="font-mono text-xs font-semibold text-[#6B7280] bg-white border border-[#E5E5E0] px-2 py-0.5 rounded-[5px] tabular-nums">
                {colLeads.length}
              </span>
            </div>

            {/* Cards */}
            <div className="flex-1 p-2.5 space-y-2.5 overflow-y-auto">
              {colLeads.map((lead) => {
                const isVip = isB2BOrVipLead(lead);
                const isDragging = draggedLeadId === lead.id;
                const notesCount = lead.notes?.length ?? 0;

                return (
                  <article
                    key={lead.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    onDragEnd={handleDragEnd}
                    className={`rounded-[8px] border p-3 transition-colors select-none cursor-grab active:cursor-grabbing ${
                      isVip
                        ? 'bg-[#FEF8E7] border-[#F3D999] hover:border-[#9A6700]'
                        : 'bg-white border-[#E5E5E0] hover:border-[#0B489A]/50'
                    } ${isDragging ? 'opacity-45' : 'opacity-100'}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectLead(lead.id)}
                      className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A] rounded-[4px]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#111827] truncate">
                          {lead.name}
                        </h3>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-[4px] text-[10px] font-semibold border ${
                            isVip
                              ? 'bg-white text-[#9A6700] border-[#F3D999]'
                              : 'bg-[#EEF4FC] text-[#0B489A] border-[#C7DDF8]'
                          }`}
                        >
                          {isVip ? tLeads('b2bBadge') : tLeads('studentBadge')}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                        {lead.subject || lead.message}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B7280]">
                        {lead.country && lead.country !== 'Unknown' ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[#F4F4F1] border border-[#E5E5E0]">
                            <Globe className="w-3 h-3" aria-hidden="true" />
                            <span className="truncate max-w-[90px]">
                              {lead.country}
                            </span>
                          </span>
                        ) : null}
                        {lead.device_type ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[#F4F4F1] border border-[#E5E5E0]">
                            {lead.device_type === 'Mobile' ? (
                              <Smartphone className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <Monitor className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>{lead.os || lead.device_type}</span>
                          </span>
                        ) : null}
                        {notesCount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[#EEF4FC] text-[#0B489A] font-mono tabular-nums">
                            <MessageSquare className="w-3 h-3" aria-hidden="true" />
                            {notesCount}
                          </span>
                        ) : null}
                      </div>
                    </button>

                    {/* Footer: Timestamp + Accessible Touch/Keyboard Stage Move */}
                    <div className="mt-3 pt-2.5 border-t border-[#E5E5E0]/80 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#6B7280] tabular-nums">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {formatRelativeTime(lead.created_at, locale)}
                      </span>

                      <select
                        aria-label={`${tLeads('moveStage')}: ${lead.name}`}
                        value={lead.status}
                        disabled={updatingStatusId === lead.id}
                        onChange={(e) =>
                          onUpdateStatus(lead.id, e.target.value)
                        }
                        className="text-[11px] font-medium text-[#4B5563] bg-[#FBFBF9] border border-[#E5E5E0] rounded-[4px] px-1.5 py-0.5 cursor-pointer hover:border-[#CFCFC7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B489A]"
                      >
                        {PIPELINE_STAGES.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {tLeads(`status.${opt.id}`)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                );
              })}

              {colLeads.length === 0 ? (
                <div className="h-24 rounded-[8px] border border-dashed border-[#CFCFC7] flex items-center justify-center px-3 text-center">
                  <span className="text-xs text-[#6B7280]">
                    {tLeads('noInquiriesColumn')}
                  </span>
                </div>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
