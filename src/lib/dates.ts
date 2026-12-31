import type { Internship } from './types';

const istFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const enInDateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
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
  return enInDateFormatter.format(parsed);
}

export function formatVerifiedDate(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp;
  return enInDateFormatter.format(parsed);
}

export const VERIFICATION_STALE_DAYS = 7;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getDaysSinceVerified(
  isoTimestamp: string,
  now: Date = new Date()
): number | null {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return null;
  return Math.max(0, Math.floor((now.getTime() - parsed.getTime()) / MS_PER_DAY));
}

export function isVerificationStale(
  isoTimestamp: string,
  now: Date = new Date(),
  staleDays: number = VERIFICATION_STALE_DAYS
): boolean {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return true;
  return now.getTime() - parsed.getTime() > staleDays * MS_PER_DAY;
}

export function needsInternshipVerification(
  item: Pick<Internship, 'status' | 'deadline' | 'updated_at'>,
  todayIST: string,
  now: Date = new Date(),
  staleDays: number = VERIFICATION_STALE_DAYS
): boolean {
  if (item.status !== 'open') return false;
  if (isDeadlinePassed(item.deadline, todayIST)) return false;
  return isVerificationStale(item.updated_at, now, staleDays);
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
