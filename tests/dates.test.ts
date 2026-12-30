import { describe, expect, it } from 'vitest';
import {
  formatDeadlineDisplay,
  formatVerifiedDate,
  getTodayIST,
  isInternshipExpired,
  filterAndSortInternships,
} from '@/lib/dates';
import type { Internship } from '@/lib/types';

function makeInternship(overrides: Partial<Internship>): Internship {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    company: 'Test Corp',
    role: 'Intern',
    description: 'Desc',
    work_mode: 'remote',
    location: 'Remote',
    stipend: '₹15,000',
    duration: '2 months',
    tags: [],
    eligible_years: [],
    apply_url: 'https://example.com/apply',
    deadline: null,
    status: 'open',
    is_featured: false,
    is_published: true,
    created_at: '2026-12-26T00:00:00Z',
    updated_at: '2026-12-26T00:00:00Z',
    ...overrides,
  };
}

describe('IST deadline rollover', () => {
  it('computes today in Asia/Kolkata across UTC midnight boundary', () => {
    // 2026-12-26T18:29:59Z is 2026-12-26 23:59:59 IST
    expect(getTodayIST(new Date('2026-12-26T18:29:59Z'))).toBe('2026-12-26');
    // 2026-12-26T18:30:00Z is 2026-12-27 00:00:00 IST
    expect(getTodayIST(new Date('2026-12-26T18:30:00Z'))).toBe('2026-12-27');
  });

  it('marks internships expired when deadline is strictly before todayIST or closed', () => {
    expect(isInternshipExpired('2026-12-26', 'open', '2026-12-27')).toBe(true);
    expect(isInternshipExpired('2026-12-27', 'open', '2026-12-27')).toBe(false);
    expect(isInternshipExpired('2026-12-28', 'closed', '2026-12-27')).toBe(true);
    expect(isInternshipExpired(null, 'open', '2026-12-27')).toBe(false);
  });

  it('hides expired internships on Open tab and sorts active before expired on All tab', () => {
    const expired = makeInternship({ id: 'exp', deadline: '2026-12-26', status: 'open' });
    const active = makeInternship({ id: 'act', deadline: '2026-12-30', status: 'open' });
    const closed = makeInternship({ id: 'cls', deadline: '2027-01-10', status: 'closed' });

    const openList = filterAndSortInternships([expired, closed, active], 'open', '2026-12-27');
    expect(openList.map((i) => i.id)).toEqual(['act']);

    const allList = filterAndSortInternships([expired, closed, active], 'all', '2026-12-27');
    expect(allList[0]?.id).toBe('act');
  });

  it('formats Last verified timestamp in Asia/Kolkata', () => {
    expect(formatVerifiedDate('2026-12-26T18:35:00.000Z')).toContain('27 Dec 2026');
  });

  it('formats deadlines consistently and handles rolling deadlines', () => {
    expect(formatDeadlineDisplay(null)).toBe('Rolling / No deadline');
    expect(formatDeadlineDisplay('2027-01-31')).toContain('31 Jan 2027');
  });
});
