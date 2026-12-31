'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { StudySubject } from '@/lib/types';
import { getSubjectVisual } from '@/lib/subjectVisuals';
import { SubjectIcon } from './SubjectIcon';

export interface SubjectMarqueeItem {
  subject: StudySubject;
  resourceCount: number;
}

function PauseIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7Z" />
    </svg>
  );
}

export function SubjectMarquee({ items }: { items: SubjectMarqueeItem[] }) {
  const [paused, setPaused] = useState(false);

  if (items.length === 0) return null;

  // Show subjects with materials first so clickable subjects appear immediately.
  const ordered = [...items]
    .sort((a, b) => Number(b.resourceCount > 0) - Number(a.resourceCount > 0))
    .map((entry) => ({
      ...entry,
      visual: getSubjectVisual(entry.subject),
    }));

  const renderChip = (
    { subject, resourceCount, visual }: (typeof ordered)[number],
    key: string,
    isClone: boolean
  ) => {
    const hasMaterial = resourceCount > 0;

    if (hasMaterial && !isClone) {
      return (
        <Link
          key={key}
          href={`/study-hub?subject=${encodeURIComponent(subject.id)}`}
          title={`${subject.name} — ${resourceCount} material${resourceCount === 1 ? '' : 's'}`}
          className={`subject-chip ${visual.chipClass} inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border-2 px-3.5 text-xs font-bold transition`}
        >
          <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">{visual.shortLabel}</span>
          <span className="editorial-count-pill rounded-full px-1.5 py-0.5 text-xs font-extrabold tabular-nums leading-none">
            {resourceCount}
          </span>
        </Link>
      );
    }

    if (hasMaterial && isClone) {
      return (
        <span
          key={key}
          className={`subject-chip ${visual.chipClass} inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border-2 px-3.5 text-xs font-bold`}
        >
          <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">{visual.shortLabel}</span>
          <span className="editorial-count-pill rounded-full px-1.5 py-0.5 text-xs font-extrabold tabular-nums leading-none">
            {resourceCount}
          </span>
        </span>
      );
    }

    return (
      <span
        key={key}
        aria-label={isClone ? undefined : `${subject.name} — Coming soon`}
        title={`${subject.name} — Coming soon`}
        className="subject-chip-soon inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border-2 border-dashed px-3.5 text-xs font-semibold"
      >
        <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0 opacity-75" />
        <span className="whitespace-nowrap">{visual.shortLabel}</span>
        <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-xs font-semibold leading-none text-slate-700">
          Coming soon
        </span>
      </span>
    );
  };

  return (
    <section
      aria-label="Browse B.Tech subjects"
      className="ui-card flex items-center gap-2.5 p-2.5 sm:p-3"
    >
      <div
        className={`subject-marquee-viewport min-w-0 flex-1 overflow-x-auto lg:overflow-hidden ${
          paused ? 'is-paused' : ''
        }`}
      >
        <div className="subject-marquee-track flex w-max items-center gap-2">
          {ordered.map((entry) => renderChip(entry, entry.subject.id, false))}
          <div aria-hidden="true" className="marquee-clone flex items-center gap-2">
            {ordered.map((entry) => renderChip(entry, `dup-${entry.subject.id}`, true))}
          </div>
        </div>
      </div>

      {/* WCAG 2.2.2 Pause/Play control — switches label cleanly without aria-pressed */}
      <button
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        aria-label={paused ? 'Play subject ticker' : 'Pause subject ticker'}
        className="ui-btn-secondary shrink-0 px-3 text-xs"
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
        <span className="hidden sm:inline">{paused ? 'Play' : 'Pause'}</span>
      </button>
    </section>
  );
}
