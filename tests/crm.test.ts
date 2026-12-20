import { describe, expect, it } from 'vitest';
import {
  PIPELINE_STAGES,
  formatRelativeTime,
  getStageConfig,
  isB2BOrVipLead,
  parsePathfinderLead,
} from '@/lib/crm';

describe('Admin CRM Utilities & Pathfinder Brief Parsing', () => {
  it('defines all 7 canonical pipeline stages in exact progression order', () => {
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

  it('classifies VIP/B2B leads accurately by institutional email OR Pathfinder B2B subject', () => {
    expect(
      isB2BOrVipLead({ email: 'dean@seoul-university.edu', subject: 'Hello' })
    ).toBe(true);
    expect(
      isB2BOrVipLead({
        email: 'director@gmail.com',
        subject: '[Pathfinder · B2B MoU] Tajikistan & Central Asia — Official MoU',
      })
    ).toBe(true);
    expect(
      isB2BOrVipLead({
        email: 'badminton.student@gmail.com',
        subject: '[Pathfinder · Student] South Korea — Bachelor',
      })
    ).toBe(false);
  });

  it('parses structured Pathfinder intake briefs cleanly into CRM drawer fields', () => {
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

  it('formats relative times across en, ru, and tg without throwing', () => {
    const oneHourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
    expect(formatRelativeTime(oneHourAgo, 'en')).toContain('hour');
    expect(formatRelativeTime(oneHourAgo, 'ru')).toContain('час');
    expect(formatRelativeTime(oneHourAgo, 'tg')).toContain('соат пеш');
  });
});
