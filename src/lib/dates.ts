import type { Internship } from './types';

const istFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getTodayIST(now: Date = new Date()): string {
  return istFormatter.format(now);
}

export function isDeadlinePassed(deadline: string | null, todayIST: string): boolean {
  if (!deadline) return false;
  return deadline < todayIST;
}

export function isInternshipExpired(
  deadline: string | null,
  status: 'open' | 'closed',
  todayIST: string
): boolean {
  if (status === 'closed') return true;
  return isDeadlinePassed(deadline, todayIST);
}

export function formatDeadlineDisplay(deadline: string | null): string {
  if (!deadline) return 'Rolling / No deadline';
  const parsed = new Date(`${deadline}T00:00:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return deadline;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatVerifiedDate(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function filterAndSortInternships(
  items: Internship[],
  tab: 'open' | 'all',
  todayIST: string
): Internship[] {
  const filtered =
    tab === 'open'
      ? items.filter((item) => !isInternshipExpired(item.deadline, item.status, todayIST))
      : [...items];

  return filtered.sort((a, b) => {
    const aExp = isInternshipExpired(a.deadline, a.status, todayIST) ? 1 : 0;
    const bExp = isInternshipExpired(b.deadline, b.status, todayIST) ? 1 : 0;
    if (aExp !== bExp) return aExp - bExp;

    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;

    if (a.deadline && b.deadline && a.deadline !== b.deadline) {
      return a.deadline < b.deadline ? -1 : 1;
    }
    if (a.deadline && !b.deadline) return -1;
    if (!a.deadline && b.deadline) return 1;

    return a.created_at < b.created_at ? 1 : -1;
  });
}
