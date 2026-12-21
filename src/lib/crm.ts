import { isVipEmail } from '@/lib/sanitize';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'meeting'
  | 'contract'
  | 'mou'
  | 'enrolled'
  | 'rejected';

export interface LeadNote {
  id: string;
  text: string;
  created_at: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  status: string;
  created_at: string;
  updated_at?: string | null;
  ip_address?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  device_type?: string | null;
  browser?: string | null;
  os?: string | null;
  country?: string | null;
  city?: string | null;
  referrer?: string | null;
  notes?: LeadNote[] | null;
}

export interface PipelineStageConfig {
  id: LeadStatus;
  badgeClass: string;
  dotColor: string;
}

// Exact CRM pipeline status tokens from DESIGN.md
export const PIPELINE_STAGES: readonly PipelineStageConfig[] = [
  {
    id: 'new',
    badgeClass: 'bg-[#EEF4FC] text-[#0B489A] border-[#C7DDF8]',
    dotColor: '#0B489A',
  },
  {
    id: 'contacted',
    badgeClass: 'bg-[#FEF8E7] text-[#9A6700] border-[#F3D999]',
    dotColor: '#9A6700',
  },
  {
    id: 'meeting',
    badgeClass: 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE]',
    dotColor: '#5B21B6',
  },
  {
    id: 'contract',
    badgeClass: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
    dotColor: '#1E40AF',
  },
  {
    id: 'mou',
    badgeClass: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    dotColor: '#065F46',
  },
  {
    id: 'enrolled',
    badgeClass: 'bg-[#F0FDFA] text-[#115E59] border-[#99F6E4]',
    dotColor: '#115E59',
  },
  {
    id: 'rejected',
    badgeClass: 'bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]',
    dotColor: '#4B5563',
  },
] as const;

export function getStageConfig(status: string): PipelineStageConfig {
  return (
    PIPELINE_STAGES.find((stage) => stage.id === status) ?? PIPELINE_STAGES[0]
  );
}

export function isB2BOrVipLead(
  lead: Pick<Lead, 'email' | 'subject'>
): boolean {
  if (isVipEmail(lead.email)) return true;
  const subj = (lead.subject || '').toLowerCase();
  return (
    subj.includes('b2b') ||
    subj.includes('partnership') ||
    subj.includes('agreement') ||
    subj.includes('delegation') ||
    subj.includes('university') ||
    subj.includes('партнер') ||
    subj.includes('партнёр') ||
    subj.includes('шарик') ||
    subj.includes('донишгоҳ')
  );
}

export interface ParsedPathfinderBrief {
  isPathfinder: boolean;
  track?: string;
  focus?: string;
  objective?: string;
  timeline?: string;
  contactHandle?: string;
  clientNote?: string;
}

export function parsePathfinderLead(
  lead: Pick<Lead, 'subject' | 'message'>
): ParsedPathfinderBrief {
  const subject = lead.subject || '';
  const message = lead.message || '';
  const isPathfinder =
    subject.startsWith('[Pathfinder') ||
    (message.includes('Track:') && message.includes('Objective:'));

  if (!isPathfinder) {
    return { isPathfinder: false };
  }

  const lines = message.split('\n');
  let track: string | undefined;
  let focus: string | undefined;
  let objective: string | undefined;
  let timeline: string | undefined;
  let contactHandle: string | undefined;
  const noteLines: string[] = [];
  let inClientNote = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (inClientNote) {
      noteLines.push(rawLine);
      continue;
    }
    if (line.startsWith('Track:')) {
      track = line.slice('Track:'.length).trim();
    } else if (line.startsWith('Focus:')) {
      focus = line.slice('Focus:'.length).trim();
    } else if (line.startsWith('Objective:')) {
      objective = line.slice('Objective:'.length).trim();
    } else if (line.startsWith('Target Timeline:')) {
      timeline = line.slice('Target Timeline:'.length).trim();
    } else if (line.startsWith('Phone / Messenger:')) {
      contactHandle = line.slice('Phone / Messenger:'.length).trim();
    } else if (line === 'Client Note:') {
      inClientNote = true;
    }
  }

  return {
    isPathfinder: true,
    track,
    focus,
    objective,
    timeline,
    contactHandle,
    clientNote: noteLines.join('\n').trim() || undefined,
  };
}

/**
 * Neutralizes spreadsheet formula injection (CSV / Excel) and applies RFC 4180 quoting.
 */
export function escapeCsvCell(value: string | null | undefined): string {
  const raw = String(value ?? '');
  const trimmedStart = raw.replace(/^[\r\n]+/, '');
  const neutralized = /^[=+\-@\t\r]/.test(trimmedStart) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildLeadsCsv(leads: Lead[]): string {
  const headers = [
    'ID',
    'Name',
    'Email',
    'Segment',
    'Status',
    'Subject',
    'Message',
    'Country',
    'City',
    'Device',
    'Referrer',
    'Created At',
  ];

  const rows = leads.map((lead) =>
    [
      lead.id,
      lead.name,
      lead.email,
      isB2BOrVipLead(lead) ? 'VIP / B2B' : 'Student / General',
      lead.status,
      lead.subject ?? '',
      lead.message,
      lead.country ?? '',
      lead.city ?? '',
      lead.device_type ?? '',
      lead.referrer ?? '',
      lead.created_at,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  // Prefix UTF-8 BOM so Excel renders Tajik & Russian Cyrillic cleanly
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

export function formatRelativeTime(
  dateString: string,
  localeCode: string
): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  const formatTajik = (absVal: number, unit: Intl.RelativeTimeFormatUnit) => {
    if (unit === 'second') return absVal < 10 ? 'ҳозир' : `${absVal} сония пеш`;
    if (unit === 'minute') return `${absVal} дақиқа пеш`;
    if (unit === 'hour') return `${absVal} соат пеш`;
    if (unit === 'day') return absVal === 1 ? 'дирӯз' : `${absVal} рӯз пеш`;
    if (unit === 'month') return `${absVal} моҳ пеш`;
    return `${absVal} сол пеш`;
  };

  const formatWithIntl = (
    value: number,
    unit: Intl.RelativeTimeFormatUnit
  ) => {
    if (localeCode === 'tg') {
      return formatTajik(Math.abs(value), unit);
    }
    const intlLocale = localeCode === 'ru' ? 'ru' : 'en';
    return new Intl.RelativeTimeFormat(intlLocale, { numeric: 'auto' }).format(
      value,
      unit
    );
  };

  if (diffSeconds < 60) return formatWithIntl(-diffSeconds, 'second');
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return formatWithIntl(-diffMinutes, 'minute');
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return formatWithIntl(-diffHours, 'hour');
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return formatWithIntl(-diffDays, 'day');
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return formatWithIntl(-diffMonths, 'month');
  const diffYears = Math.floor(diffMonths / 12);
  return formatWithIntl(-diffYears, 'year');
}
