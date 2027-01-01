'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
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
import { getSubjectVisual } from '@/lib/subjectVisuals';
import type { StudyResource, StudySubject } from '@/lib/types';
import { SubjectIcon } from './SubjectIcon';
import { ExternalLinkIcon, SearchIcon, ShareIcon, SlidersIcon, XIcon } from './Icons';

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
      if (
        !item.branches.includes('all') &&
        !item.branches.includes(branch as StudyResource['branches'][number])
      ) {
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
  const sheetRef = useRef<HTMLDialogElement | null>(null);
  const sheetTitleId = useId();

  const hasPref = hasStudyPreference(preference);
  const showPrefForm = !hasPref || editingPref;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Light-dismiss fallback for browsers without native <dialog closedby="any"> (e.g., Safari)
  useEffect(() => {
    const dialog = sheetRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    function handleBackdropClick(event: MouseEvent) {
      if (!dialog || event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    }

    dialog.addEventListener('click', handleBackdropClick);
    return () => dialog.removeEventListener('click', handleBackdropClick);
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

  const subjectNameById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.code ? `${s.name} (${s.code})` : s.name])),
    [subjects]
  );

  const activeFilterChips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (branch !== 'all') {
    activeFilterChips.push({
      key: 'branch',
      label: BRANCH_LABELS[branch],
      clear: { branch: 'all' },
    });
  }
  if (year !== 0) {
    activeFilterChips.push({
      key: 'year',
      label: `Year ${year}`,
      clear: { year: '0' },
    });
  }
  if (semester !== 0) {
    activeFilterChips.push({
      key: 'sem',
      label: getSemesterLabel(semester),
      clear: { sem: '0' },
    });
  }
  if (subjectId) {
    activeFilterChips.push({
      key: 'subject',
      label: subjectNameById.get(subjectId) ?? 'Subject',
      clear: { subject: '' },
    });
  }
  if (resourceType !== 'all') {
    const typeLabel =
      RESOURCE_TYPE_LABELS[resourceType as keyof typeof RESOURCE_TYPE_LABELS] ?? resourceType;
    activeFilterChips.push({
      key: 'type',
      label: typeLabel,
      clear: { type: 'all' },
    });
  }
  if (query.trim()) {
    activeFilterChips.push({
      key: 'q',
      label: `"${query.trim()}"`,
      clear: { q: '' },
    });
  }

  const sheetFilterCount =
    (branch !== 'all' ? 1 : 0) +
    (year !== 0 ? 1 : 0) +
    (semester !== 0 ? 1 : 0) +
    (subjectId ? 1 : 0);

  const hasAnyFilter = activeFilterChips.length > 0;

  function updateFilters(updates: Record<string, string>) {
    updateParams(updates);
    setVisibleCount(PAGE_SIZE);
  }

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

  function openFilterSheet() {
    sheetRef.current?.showModal();
  }

  function closeFilterSheet() {
    sheetRef.current?.close();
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
    <div className="space-y-4 lg:flex lg:items-start lg:gap-6 lg:space-y-0">
      {/* Desktop sticky sidebar + Mobile easy-reach search & Filters trigger */}
      <aside
        aria-label="Study Hub filters"
        className="ui-card space-y-3 lg:sticky lg:top-20 lg:w-72 lg:shrink-0 lg:space-y-4"
      >
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search study materials</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateFilters({ q: e.target.value })}
              placeholder="Search subject or code…"
              className="ui-input pl-9 pr-3 lg:pr-9"
            />
            <kbd
              aria-hidden="true"
              className="search-kbd pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-xs font-semibold lg:inline-block"
            >
              /
            </kbd>
          </label>
          <button
            type="button"
            onClick={openFilterSheet}
            aria-haspopup="dialog"
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition lg:hidden ${
              sheetFilterCount > 0
                ? 'border-rose-300 bg-rose-50 text-rose-800'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <SlidersIcon className="h-4 w-4" />
            Filters{sheetFilterCount > 0 ? ` (${sheetFilterCount})` : ''}
          </button>
        </div>

        {/* Horizontal single-row type chips on mobile; neatly wrapped on desktop */}
        <div
          className="-mx-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-1 sm:-mx-5 sm:px-5 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0"
          role="group"
          aria-label="Resource type"
        >
          <button
            type="button"
            onClick={() => updateFilters({ type: 'all' })}
            className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition lg:min-h-[36px] lg:px-3 ${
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
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition lg:min-h-[36px] lg:px-3 ${
                resourceType === type
                  ? 'bg-rose-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {RESOURCE_TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        {/* Desktop-only always-visible filter controls */}
        <div className="hidden space-y-3 border-t border-slate-100 pt-4 lg:block">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Branch
            <select
              value={branch}
              onChange={(e) => updateFilters({ branch: e.target.value })}
              className="ui-input"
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
              className="ui-input"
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
              className="ui-input"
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
              className="ui-input"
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

      {/* Mobile / Tablet native bottom-sheet filter dialog */}
      <dialog
        ref={sheetRef}
        aria-labelledby={sheetTitleId}
        className="bottom-sheet lg:hidden"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <span
                aria-hidden="true"
                className="mx-auto mb-2 block h-1 w-10 rounded-full bg-slate-300"
              />
              <h2 id={sheetTitleId} className="text-base font-bold text-slate-900">
                Filter study materials
              </h2>
            </div>
            <button
              type="button"
              onClick={closeFilterSheet}
              aria-label="Close filters"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4 p-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">Resource type</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateFilters({ type: 'all' })}
                  className={`min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition ${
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
                    className={`min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition ${
                      resourceType === type
                        ? 'bg-rose-800 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {RESOURCE_TYPE_LABELS[type]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
                Branch
                <select
                  value={branch}
                  onChange={(e) => updateFilters({ branch: e.target.value })}
                  className="ui-input"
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
                  className="ui-input"
                >
                  {YEAR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-600">
                Semester
                <select
                  value={String(semester)}
                  onChange={(e) => updateFilters({ sem: e.target.value })}
                  className="ui-input"
                >
                  {SEMESTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-slate-600">
                Subject
                <select
                  value={subjectId}
                  onChange={(e) => updateFilters({ subject: e.target.value })}
                  className="ui-input"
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
          </div>

          <div className="flex gap-2.5 border-t border-slate-100 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
            <button
              type="button"
              onClick={() => {
                clearParams();
                setVisibleCount(PAGE_SIZE);
              }}
              className="ui-btn-secondary flex-1"
            >
              Reset
            </button>
            <button type="button" onClick={closeFilterSheet} className="ui-btn-primary flex-1">
              Show {filtered.length} result{filtered.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      </dialog>

      <div className="min-w-0 flex-1 space-y-4">
        {/* Saved branch & semester preference bar */}
        <section
          aria-label="Your branch and semester preference"
          className={`rounded-2xl border p-4 ${
            hasPref && !showPrefForm
              ? 'border-rose-200 bg-rose-50'
              : 'border-slate-200 bg-white'
          }`}
        >
          {showPrefForm ? (
            <form
              onSubmit={handleSavePreference}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs font-semibold text-slate-900">
                  Personalize your notes (saved on this device)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Preferred branch"
                    value={draftBranch}
                    onChange={(e) => setDraftBranch(e.target.value)}
                    className="ui-input text-xs sm:text-sm"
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
                    className="ui-input text-xs sm:text-sm"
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
                  className="ui-btn-primary flex-1 sm:flex-none"
                >
                  Save preference
                </button>
                {hasPref ? (
                  <button
                    type="button"
                    onClick={() => setEditingPref(false)}
                    className="ui-btn-secondary"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-rose-900">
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
                <p className="text-xs text-rose-800">
                  {prefStorageBlocked
                    ? 'Storage is blocked — saved for this visit only.'
                    : 'Saved on this device only (no login needed).'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={openPrefEditor}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-rose-200 bg-white px-3.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={handleClearPreference}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-3 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Active removable filter chips */}
        {activeFilterChips.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => updateFilters(chip.clear)}
                aria-label={`Remove ${chip.label} filter`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
              >
                <span>{chip.label}</span>
                <XIcon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-600 tabular-nums">
            Showing {shown.length} of {filtered.length} material{filtered.length === 1 ? '' : 's'}
          </p>

          <div className="flex items-center gap-2">
            {hasAnyFilter ? (
              <button
                type="button"
                onClick={() => clearParams()}
                className="inline-flex min-h-[44px] items-center rounded-full px-3.5 text-xs font-semibold text-rose-800 hover:bg-rose-50 lg:min-h-[36px]"
              >
                Clear all
              </button>
            ) : null}
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:min-h-[36px]"
            >
              <ShareIcon className="h-3.5 w-3.5" />
              {copied ? 'Copied!' : 'Share link'}
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="ui-card border-dashed p-10 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No study materials match these filters.
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Try removing a filter or searching with a shorter keyword.
            </p>
            <button
              type="button"
              onClick={() => clearParams()}
              className="ui-btn-secondary mt-4"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {shown.map(({ item, safeUrl }) => {
                const matchScore = getPreferenceMatchScore(item, preference);
                const visual = getSubjectVisual(item.subject);
                const cardInner = (
                  <>
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`subject-icon ${visual.iconBgClass} flex h-9 w-9 shrink-0 items-center justify-center rounded-lg`}
                      >
                        <SubjectIcon category={visual.category} className="h-4 w-4" />
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {matchScore > 0 ? (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            {matchScore === 2 ? 'For you' : 'Shared match'}
                          </span>
                        ) : null}
                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                          {RESOURCE_TYPE_LABELS[item.resource_type]}
                        </span>
                        {item.branches.map((b) => (
                          <span
                            key={b}
                            className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700"
                          >
                            {BRANCH_LABELS[b] ?? b.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </div>

                    <h2 className="mt-3 text-base font-bold leading-snug text-slate-900 group-hover:text-rose-800">
                      {item.title}
                    </h2>
                    {item.subject ? (
                      <p className="mt-1 text-xs font-medium text-slate-600">
                        {item.subject.name}
                        {item.subject.code ? ` · ${item.subject.code}` : ''}
                      </p>
                    ) : null}
                    {item.description ? (
                      <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
                    ) : null}

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <span className="text-xs font-medium text-slate-600">
                        {item.year === 0 ? 'All Years' : `Year ${item.year}`} ·{' '}
                        {getSemesterLabel(item.semester)}
                      </span>
                      {safeUrl ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-800 group-hover:underline">
                          Open
                          <ExternalLinkIcon className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Invalid link</span>
                      )}
                    </div>
                  </>
                );

                return safeUrl ? (
                  <a
                    key={item.id}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`ui-card card-lift group flex flex-col ${
                      matchScore > 0 ? 'border-rose-300' : ''
                    }`}
                  >
                    {cardInner}
                  </a>
                ) : (
                  <article
                    key={item.id}
                    className={`ui-card flex flex-col ${matchScore > 0 ? 'border-rose-300' : ''}`}
                  >
                    {cardInner}
                  </article>
                );
              })}
            </div>

            {filtered.length > visibleCount ? (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="ui-btn-secondary"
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
