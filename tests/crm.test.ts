import { describe, expect, it } from 'vitest';
import {
  PIPELINE_STAGES,
  buildLeadsCsv,
  escapeCsvCell,
  formatRelativeTime,
  getStageConfig,
  isB2BOrVipLead,
  parsePathfinderLead,
  type Lead,
} from '@/lib/crm';

describe('Admin CRM Utilities, CSV Export & Lead Classification', () => {
  it('defines all 7 canonical pipeline stages in exact progression order (DB compatible)', () => {
    expect(PIPELINE_STAGES.map((s) => s.id)).toEqual([
      'new',
      'contacted',
      'meeting',
      'contract',
      'mou',
      'enrolled',
      'rejected',
    ]);
    expect(getStageConfig('mou').id).toBe('mou');
    expect(getStageConfig('unknown_stage').id).toBe('new');
  });

  it('classifies VIP/B2B leads accurately by institutional email OR partnership subject', () => {
    expect(
      isB2BOrVipLead({ email: 'dean@seoul-university.edu', subject: 'Hello' })
    ).toBe(true);
    expect(
      isB2BOrVipLead({
        email: 'director@gmail.com',
        subject: 'Official University Partnership Proposal',
      })
    ).toBe(true);
    expect(
      isB2BOrVipLead({
        email: 'badminton.student@gmail.com',
        subject: 'Study in South Korea — Bachelor',
      })
    ).toBe(false);
  });

  it('parses legacy structured intake briefs cleanly into CRM drawer fields', () => {
    const parsed = parsePathfinderLead({
      subject: '[Pathfinder · Student] South Korea — Bachelor’s Degree Program',
      message: [
        'Track: Student & Family Advisory (Student)',
        'Focus: South Korea',
        'Objective: Bachelor’s Degree Program',
        'Target Timeline: Upcoming Intake (3–6 months)',
        'Phone / Messenger: +992900112233',
        '',
        'Client Note:',
        'IELTS 7.0, GPA 3.9',
      ].join('\n'),
    });

    expect(parsed.isPathfinder).toBe(true);
    expect(parsed.track).toBe('Student & Family Advisory (Student)');
    expect(parsed.focus).toBe('South Korea');
    expect(parsed.objective).toBe('Bachelor’s Degree Program');
    expect(parsed.timeline).toBe('Upcoming Intake (3–6 months)');
    expect(parsed.contactHandle).toBe('+992900112233');
    expect(parsed.clientNote).toBe('IELTS 7.0, GPA 3.9');

    const regular = parsePathfinderLead({
      subject: 'General question',
      message: 'Hello, what are your office hours in Dushanbe?',
    });
    expect(regular.isPathfinder).toBe(false);
  });

  it('neutralizes CSV formula injection and outputs UTF-8 BOM RFC 4180 CSV', () => {
    expect(escapeCsvCell('=SUM(A1:A5)')).toBe(`"'=SUM(A1:A5)"`);
    expect(escapeCsvCell('+cmd|/C calc')).toBe(`"'+cmd|/C calc"`);
    expect(escapeCsvCell('-1+1')).toBe(`"'-1+1"`);
    expect(escapeCsvCell('@evil')).toBe(`"'@evil"`);
    expect(escapeCsvCell('Say "Hello"')).toBe(`"Say ""Hello"""`);

    const sampleLead: Lead = {
      id: '11111111-1111-4111-8111-111111111111',
      name: '=HYPERLINK("http://evil")',
      email: 'director@university.edu',
      subject: 'Official Partnership',
      message: 'Line 1\nLine 2',
      status: 'new',
      created_at: '2026-12-20T10:00:00.000Z',
      country: 'KR',
    };

    const csv = buildLeadsCsv([sampleLead]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain(`"'=HYPERLINK(""http://evil"")"`);
    expect(csv).toContain('"VIP / B2B"');
  });

  it('formats relative times across en, ru, and tg without throwing', () => {
    const oneHourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
    expect(formatRelativeTime(oneHourAgo, 'en')).toContain('hour');
    expect(formatRelativeTime(oneHourAgo, 'ru')).toContain('час');
    expect(formatRelativeTime(oneHourAgo, 'tg')).toContain('соат пеш');
  });
});
