'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { WORK_MODES, WORK_MODE_LABELS } from '@/lib/constants';
import {
  filterAndSortInternships,
  formatDeadlineDisplay,
  formatVerifiedDate,
  isDeadlinePassed,
  isInternshipExpired,
} from '@/lib/dates';
import {
  removeTrackedInState,
  toggleAppliedInState,
  toggleSavedInState,
} from '@/lib/tracker';
import { useTodayIST, useTracker } from '@/lib/useClientState';
import { useUrlSearchParams } from '@/lib/useUrlSearchParams';
import type { Internship } from '@/lib/types';
import { BookmarkIcon, CheckCircleIcon, SearchIcon } from './Icons';

type TabKey = 'open' | 'all' | 'saved' | 'applied';

function getCompanyInitials(company: string): string {
  const words = company
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'IN';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function InternshipsBrowser({
  internships,
  initialTodayIST,
}: {
  internships: Internship[];
  initialTodayIST: string;
}) {
  const { params: searchParams, updateParams: updateFilters } = useUrlSearchParams('/internships');

  const rawTab = searchParams.get('tab') ?? 'open';
  const tab: TabKey =
    rawTab === 'all' || rawTab === 'saved' || rawTab === 'applied' ? rawTab : 'open';
  const mode = searchParams.get('mode') ?? 'all';
  const year = Number(searchParams.get('year') ?? '0') || 0;
  const tag = searchParams.get('tag') ?? '';
  const query = searchParams.get('q') ?? '';

  // Re-evaluate deadline in the student's browser using India time (Asia/Kolkata)
  // so cached ISR pages never show expired roles as open past midnight IST.
  const todayIST = useTodayIST(initialTodayIST);
  const { tracker, storageBlocked, updateTracker } = useTracker();

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const item of internships) {
      for (const t of item.tags) set.add(t);
    }
    return Array.from(set).sort();
  }, [internships]);

  const byId = useMemo(() => {
    const map = new Map<string, Internship>();
    for (const item of internships) map.set(item.id, item);
    return map;
  }, [internships]);

  const unavailableTrackedIds = useMemo(() => {
    if (tab !== 'saved' && tab !== 'applied') return [];
    return Object.entries(tracker.items)
      .filter(([id, entry]) => (tab === 'saved' ? entry.saved : entry.applied) && !byId.has(id))
      .map(([id]) => id);
  }, [tab, tracker.items, byId]);

  const filtered = useMemo(() => {
    let base: Internship[];
    if (tab === 'saved') {
      base = internships.filter((item) => tracker.items[item.id]?.saved);
    } else if (tab === 'applied') {
      base = internships.filter((item) => tracker.items[item.id]?.applied);
    } else {
      base = filterAndSortInternships(internships, tab, todayIST);
    }

    const needle = query.trim().toLowerCase();
    return base.filter((item) => {
      if (mode !== 'all' && item.work_mode !== mode) return false;
      if (year !== 0 && item.eligible_years.length > 0 && !item.eligible_years.includes(year)) {
        return false;
      }
      if (tag && !item.tags.includes(tag)) return false;
      if (needle) {
        const hay = [item.company, item.role, item.location ?? '', item.tags.join(' ')]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [internships, tab, todayIST, tracker.items, mode, year, tag, query]);

  const { savedCount, appliedCount } = useMemo(() => {
    let saved = 0;
    let applied = 0;
    for (const entry of Object.values(tracker.items)) {
      if (entry.saved) saved += 1;
      if (entry.applied) applied += 1;
    }
    return { savedCount: saved, appliedCount: applied };
  }, [tracker.items]);

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'open', label: 'Open' },
    { key: 'all', label: 'All' },
    { key: 'saved', label: `Saved (${savedCount})` },
    { key: 'applied', label: `Applied (${appliedCount})` },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="-mx-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="tablist"
          aria-label="Internship tabs"
        >
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => updateFilters({ tab: t.key === 'open' ? '' : t.key })}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 text-xs font-semibold tabular-nums transition sm:text-sm ${
                tab === t.key
                  ? 'bg-rose-800 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-600">
          {storageBlocked
            ? 'Browser storage is blocked — Saved/Applied changes last for this session only.'
            : 'Saved on this device only (no login needed).'}
        </p>
      </div>

      <div className="ui-card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative sm:col-span-2 lg:col-span-1">
            <span className="sr-only">Search internships</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateFilters({ q: e.target.value })}
              placeholder="Company, role, tag…"
              className="ui-input pl-9 pr-3 lg:pr-9"
            />
            <kbd
              aria-hidden="true"
              className="search-kbd pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-xs font-semibold lg:inline-block"
            >
              /
            </kbd>
          </label>

          <select
            aria-label="Work mode"
            value={mode}
            onChange={(e) => updateFilters({ mode: e.target.value })}
            className="ui-input"
          >
            <option value="all">All Work Modes</option>
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                {WORK_MODE_LABELS[m]}
              </option>
            ))}
          </select>

          <select
            aria-label="Eligible year"
            value={String(year)}
            onChange={(e) => updateFilters({ year: e.target.value })}
            className="ui-input"
          >
            <option value="0">All Eligible Years</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th Year</option>
          </select>

          <select
            aria-label="Filter by tag"
            value={tag}
            onChange={(e) => updateFilters({ tag: e.target.value })}
            className="ui-input"
          >
            <option value="">All Tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {unavailableTrackedIds.length > 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {unavailableTrackedIds.length} previously tracked internship
              {unavailableTrackedIds.length === 1 ? ' is' : 's are'} no longer published.
            </span>
            <button
              type="button"
              onClick={() => {
                updateTracker((prev) => {
                  let next = prev;
                  for (const id of unavailableTrackedIds) next = removeTrackedInState(next, id);
                  return next;
                });
              }}
              className="rounded-lg bg-amber-200/70 px-2.5 py-1 font-semibold hover:bg-amber-200"
            >
              Remove unavailable
            </button>
          </div>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          {tab === 'saved'
            ? 'No saved internships yet. Tap the bookmark icon on any role.'
            : tab === 'applied'
              ? 'No internships marked as applied yet.'
              : 'No matching internships right now. Try switching to the All tab or clearing filters.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filtered.map((item) => {
            const expired = isInternshipExpired(item.deadline, item.status, todayIST);
            const passed = isDeadlinePassed(item.deadline, todayIST);
            const entry = tracker.items[item.id] ?? { saved: false, applied: false };

            return (
              <article
                key={item.id}
                className={`ui-card card-lift flex flex-col ${
                  expired ? 'opacity-85' : 'hover:border-rose-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="subject-icon subject-icon-code flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black"
                  >
                    {getCompanyInitials(item.company)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-600">
                        {item.company}
                      </p>
                      <div className="flex shrink-0 flex-wrap items-center gap-1">
                        {expired ? (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                            {item.status === 'closed' ? 'Closed' : 'Expired'}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            {WORK_MODE_LABELS[item.work_mode]}
                          </span>
                        )}
                        {item.is_featured && !expired ? (
                          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                            Featured
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <Link
                      href={`/internships/${item.id}`}
                      className="mt-1 block text-[15px] font-semibold leading-snug text-slate-900 hover:text-rose-800"
                    >
                      {item.role}
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  {item.stipend ? (
                    <span className="font-semibold text-slate-900">{item.stipend}</span>
                  ) : null}
                  {item.duration ? <span>{item.duration}</span> : null}
                  <span>
                    {item.eligible_years.length === 0
                      ? 'All Years'
                      : `Year ${item.eligible_years.join(', ')}`}
                  </span>
                </div>

                {item.tags.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 4).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => updateFilters({ tag: t })}
                        className="min-h-[32px] rounded-full bg-slate-100 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
                      >
                        #{t}
                      </button>
                    ))}
                  </div>
                ) : null}

                <div className="mt-auto space-y-3 border-t border-slate-100 pt-4">
                  <div className="space-y-0.5">
                    <span
                      className={`block text-xs tabular-nums ${
                        passed ? 'font-semibold text-rose-800' : 'text-slate-600'
                      }`}
                    >
                      {passed
                        ? `Expired (${formatDeadlineDisplay(item.deadline)})`
                        : `Deadline: ${formatDeadlineDisplay(item.deadline)}`}
                    </span>
                    <span className="block text-xs tabular-nums text-slate-500">
                      Last verified: {formatVerifiedDate(item.updated_at)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateTracker((prev) => toggleSavedInState(prev, item.id))}
                      aria-label={entry.saved ? 'Remove bookmark' : 'Save internship'}
                      className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                        entry.saved
                          ? 'border-rose-300 bg-rose-50 text-rose-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <BookmarkIcon filled={entry.saved} className="h-4 w-4" />
                      {entry.saved ? 'Saved' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTracker((prev) => toggleAppliedInState(prev, item.id))}
                      className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                        entry.applied
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                      {entry.applied ? 'Applied' : 'Mark Applied'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
