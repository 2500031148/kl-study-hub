'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BRANCH_CODES,
  BRANCH_LABELS,
  RESOURCE_TYPES,
  RESOURCE_TYPE_LABELS,
  SEMESTER_OPTIONS,
  YEAR_OPTIONS,
  getSemesterLabel,
  normalizeBranchCode,
} from '@/lib/constants';
import { useUrlSearchParams } from '@/lib/useUrlSearchParams';
import { useStudyPreference } from '@/lib/useClientState';
import {
  getPreferenceMatchScore,
  hasStudyPreference,
  normalizeStudyPreference,
  sortByStudyPreference,
} from '@/lib/preferences';
import { isSafeHttpsUrl } from '@/lib/url';
import type { StudyResource, StudySubject } from '@/lib/types';
import { ExternalLinkIcon, SearchIcon, ShareIcon } from './Icons';

const PAGE_SIZE = 24;
const SPECIFIC_BRANCHES = BRANCH_CODES.filter((code) => code !== 'all');
const SPECIFIC_SEMESTERS = SEMESTER_OPTIONS.filter((opt) => opt.value !== 0);

function getIndexedItem<T extends { item: StudyResource }>(entry: T): StudyResource {
  return entry.item;
}

interface IndexedResource {
  item: StudyResource;
  safeUrl: string | null;
  searchText: string;
}

function filterIndexedResources(
  indexedResources: IndexedResource[],
  branch: string,
  year: number,
  semester: number,
  subjectId: string,
  resourceType: string,
  query: string
): IndexedResource[] {
  const needle = query.trim().toLowerCase();
  return indexedResources.filter(({ item, searchText }) => {
    if (branch !== 'all') {
      if (!item.branches.includes('all') && !item.branches.includes(branch as StudyResource['branches'][number])) {
        return false;
      }
    }
    if (year !== 0 && item.year !== 0 && item.year !== year) return false;
    if (semester !== 0 && item.semester !== 0 && item.semester !== semester) return false;
    if (subjectId && item.subject_id !== subjectId) return false;
    if (resourceType !== 'all' && item.resource_type !== resourceType) return false;
    if (needle && !searchText.includes(needle)) return false;
    return true;
  });
}

export function StudyHubBrowser({
  resources,
  subjects,
}: {
  resources: StudyResource[];
  subjects: StudySubject[];
}) {
  const { params: searchParams, updateParams, clearParams } = useUrlSearchParams('/study-hub');

  const branchParam = searchParams.get('branch') ?? 'all';
  const branch = normalizeBranchCode(branchParam) ?? 'all';
  const year = Number(searchParams.get('year') ?? '0') || 0;
  const semester = Number(searchParams.get('sem') ?? '0') || 0;
  const subjectId = searchParams.get('subject') ?? '';
  const resourceType = searchParams.get('type') ?? 'all';
  const query = searchParams.get('q') ?? '';

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [copied, setCopied] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const {
    preference,
    storageBlocked: prefStorageBlocked,
    savePreference,
    clearPreference,
  } = useStudyPreference();
  const [editingPref, setEditingPref] = useState(false);
  const [draftBranch, setDraftBranch] = useState('');
  const [draftSemester, setDraftSemester] = useState('');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasPref = hasStudyPreference(preference);
  const showPrefForm = !hasPref || editingPref;

  function openPrefEditor() {
    setDraftBranch(preference.branch ?? '');
    setDraftSemester(preference.semester !== null ? String(preference.semester) : '');
    setEditingPref(true);
  }

  function handleSavePreference(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = normalizeStudyPreference(draftBranch, draftSemester);
    if (!hasStudyPreference(next)) return;
    savePreference(next);
    setEditingPref(false);
    setVisibleCount(PAGE_SIZE);
  }

  function handleClearPreference() {
    clearPreference();
    setDraftBranch('');
    setDraftSemester('');
    setEditingPref(false);
    setVisibleCount(PAGE_SIZE);
  }

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const indexedResources = useMemo(
    () =>
      resources.map((item) => ({
        item,
        safeUrl: isSafeHttpsUrl(item.external_url) ? item.external_url : null,
        searchText: [
          item.title,
          item.description ?? '',
          item.subject?.name ?? '',
          item.subject?.code ?? '',
        ]
          .join(' ')
          .toLowerCase(),
      })),
    [resources]
  );

  const activeFilterCount =
    (branch !== 'all' ? 1 : 0) +
    (year !== 0 ? 1 : 0) +
    (semester !== 0 ? 1 : 0) +
    (subjectId ? 1 : 0);

  const hasAnyFilter = activeFilterCount > 0 || resourceType !== 'all' || Boolean(query.trim());

  function updateFilters(updates: Record<string, string>) {
    updateParams(updates);
    setVisibleCount(PAGE_SIZE);
  }

  const filtered = filterIndexedResources(
    indexedResources,
    branch,
    year,
    semester,
    subjectId,
    resourceType,
    query
  );

  const ordered = sortByStudyPreference(filtered, preference, getIndexedItem);

  const shown = ordered.slice(0, visibleCount);

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-4 sm:space-y-5 lg:flex lg:items-start lg:gap-6 lg:space-y-0">
      <aside
        aria-label="Study Hub filters"
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-5 lg:sticky lg:top-20 lg:w-72 lg:shrink-0 lg:space-y-4"
      >
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search study materials</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateFilters({ q: e.target.value })}
              placeholder="Search subject or code…"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-100 lg:pr-9"
            />
            <kbd
              aria-hidden="true"
              className="search-kbd pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold lg:inline-block"
            >
              /
            </kbd>
          </label>
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            aria-expanded={filtersOpen}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border px-3.5 text-xs font-semibold transition sm:hidden ${
              filtersOpen || activeFilterCount > 0
                ? 'border-rose-300 bg-rose-50 text-rose-800'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>
        </div>

        {/* Horizontal single-row type chips on mobile; neatly wrapped inside sticky sidebar on desktop */}
        <div
          className="-mx-3.5 flex flex-nowrap gap-1.5 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="group"
          aria-label="Resource type"
        >
          <button
            type="button"
            onClick={() => updateFilters({ type: 'all' })}
            className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
              resourceType === 'all'
                ? 'bg-rose-800 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Types
          </button>
          {RESOURCE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => updateFilters({ type })}
              className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                resourceType === type
                  ? 'bg-rose-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {RESOURCE_TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        {/* Dropdown filters: collapsible 2-col on mobile, 2-col on tablet, stacked in sticky sidebar on desktop */}
        <div
          className={`${
            filtersOpen ? 'grid' : 'hidden'
          } grid-cols-2 gap-2.5 border-t border-slate-100 pt-3 sm:grid sm:grid-cols-2 sm:gap-3 lg:grid-cols-1 lg:pt-4`}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Branch
            <select
              value={branch}
              onChange={(e) => updateFilters({ branch: e.target.value })}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-rose-700 focus:outline-none sm:px-3"
            >
              {BRANCH_CODES.map((code) => (
                <option key={code} value={code}>
                  {BRANCH_LABELS[code]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Year
            <select
              value={String(year)}
              onChange={(e) => updateFilters({ year: e.target.value })}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-rose-700 focus:outline-none sm:px-3"
            >
              {YEAR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Semester
            <select
              value={String(semester)}
              onChange={(e) => updateFilters({ sem: e.target.value })}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-rose-700 focus:outline-none sm:px-3"
            >
              {SEMESTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Subject
            <select
              value={subjectId}
              onChange={(e) => updateFilters({ subject: e.target.value })}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-rose-700 focus:outline-none sm:px-3"
            >
              <option value="">All Subjects</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.name}
                  {subj.code ? ` (${subj.code})` : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
      </aside>

      <div className="min-w-0 flex-1 space-y-4">
        <section
          aria-label="Your branch and semester preference"
          className={`rounded-2xl border p-3.5 sm:p-4 ${
            hasPref && !showPrefForm
              ? 'border-rose-200 bg-rose-50'
              : 'border-slate-200 bg-white'
          }`}
        >
          {showPrefForm ? (
            <form
              onSubmit={handleSavePreference}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-semibold text-slate-900">
                  Personalize your notes (saved on this device)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Preferred branch"
                    value={draftBranch}
                    onChange={(e) => setDraftBranch(e.target.value)}
                    className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 focus:border-rose-700 focus:outline-none sm:text-sm"
                  >
                    <option value="">Any branch</option>
                    {SPECIFIC_BRANCHES.map((code) => (
                      <option key={code} value={code}>
                        {BRANCH_LABELS[code]}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Preferred semester"
                    value={draftSemester}
                    onChange={(e) => setDraftSemester(e.target.value)}
                    className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 focus:border-rose-700 focus:outline-none sm:text-sm"
                  >
                    <option value="">Any semester</option>
                    {SPECIFIC_SEMESTERS.map((opt) => (
                      <option key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="submit"
                  disabled={!draftBranch && !draftSemester}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-xl bg-rose-800 px-4 text-xs font-semibold text-white transition hover:bg-rose-900 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:flex-none"
                >
                  Save preference
                </button>
                {hasPref ? (
                  <button
                    type="button"
                    onClick={() => setEditingPref(false)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-rose-900 sm:text-sm">
                  Showing{' '}
                  <span>
                    {[
                      preference.branch ? BRANCH_LABELS[preference.branch] : null,
                      preference.semester !== null ? getSemesterLabel(preference.semester) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>{' '}
                  first
                </p>
                <p className="text-[11px] text-rose-800">
                  {prefStorageBlocked
                    ? 'Storage is blocked — saved for this visit only.'
                    : 'Saved on this device only (no login needed).'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={openPrefEditor}
                  className="inline-flex min-h-[34px] items-center justify-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={handleClearPreference}
                  className="inline-flex min-h-[34px] items-center justify-center rounded-lg px-2.5 text-xs font-medium text-rose-800 hover:bg-rose-100"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-500">
            Showing {shown.length} of {filtered.length} material{filtered.length === 1 ? '' : 's'}
          </p>

          <div className="flex items-center gap-2">
            {hasAnyFilter ? (
              <button
                type="button"
                onClick={() => clearParams()}
                className="min-h-[34px] rounded-full px-3 py-1 text-xs font-medium text-rose-800 hover:bg-rose-50"
              >
                Clear
              </button>
            ) : null}
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ShareIcon className="h-3.5 w-3.5" />
              {copied ? 'Copied!' : 'Share link'}
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No study materials match these filters.</p>
            <button
              type="button"
              onClick={() => clearParams()}
              className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
              {shown.map(({ item, safeUrl }) => {
                const matchScore = getPreferenceMatchScore(item, preference);
                return (
                  <article
                    key={item.id}
                    className={`card-lift flex flex-col rounded-2xl border bg-white p-4 hover:border-rose-300 sm:p-5 ${
                      matchScore > 0 ? 'border-rose-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      {matchScore > 0 ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {matchScore === 2 ? 'For you' : 'Shared match'}
                        </span>
                      ) : null}
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
                        {RESOURCE_TYPE_LABELS[item.resource_type]}
                      </span>
                      {item.branches.map((b) => (
                        <span
                          key={b}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {BRANCH_LABELS[b] ?? b.toUpperCase()}
                        </span>
                      ))}
                    </div>

                    <h2 className="mt-2.5 text-base font-semibold leading-snug text-slate-900">
                      {item.title}
                    </h2>
                    {item.subject ? (
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {item.subject.name}
                        {item.subject.code ? ` · ${item.subject.code}` : ''}
                      </p>
                    ) : null}
                    {item.description ? (
                      <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
                    ) : null}

                    <div className="mt-auto flex flex-col gap-2.5 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs text-slate-500">
                        {item.year === 0 ? 'All Years' : `Year ${item.year}`} ·{' '}
                        {getSemesterLabel(item.semester)}
                      </span>
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-800 sm:min-h-[38px] sm:w-auto sm:px-3.5"
                        >
                          Open
                          <ExternalLinkIcon className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Invalid link</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {filtered.length > visibleCount ? (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Load more ({filtered.length - visibleCount} remaining)
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
