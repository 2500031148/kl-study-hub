'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { StudySubject } from '@/lib/types';
import { getSubjectVisual } from '@/lib/subjectVisuals';
import { SubjectIcon } from './SubjectIcon';
import { ExternalLinkIcon } from './Icons';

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

export function SubjectMarquee({
  items,
  feedbackUrl,
}: {
  items: SubjectMarqueeItem[];
  feedbackUrl: string | null;
}) {
  const [paused, setPaused] = useState(false);

  const available = items
    .filter((entry) => entry.resourceCount > 0)
    .sort((a, b) => b.resourceCount - a.resourceCount)
    .map((entry) => ({
      ...entry,
      visual: getSubjectVisual(entry.subject),
    }));

  const requestChip = feedbackUrl ? (
    <a
      href={feedbackUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-dashed border-rose-300 bg-rose-50 px-3.5 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
    >
      <span>Request a subject</span>
      <ExternalLinkIcon className="h-3.5 w-3.5" />
    </a>
  ) : (
    <Link
      href="/community"
      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-dashed border-rose-300 bg-rose-50 px-3.5 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
    >
      <span>Request a subject →</span>
    </Link>
  );

  // Use a clean static row until there are enough real subjects to scroll smoothly.
  if (available.length < 5) {
    return (
      <section
        aria-label="Browse B.Tech subjects"
        className="ui-card flex flex-wrap items-center gap-2 p-2.5 sm:p-3"
      >
        <span className="px-1 text-xs font-bold uppercase tracking-wide text-slate-600">
          Subjects
        </span>
        {available.map(({ subject, resourceCount, visual }) => (
          <Link
            key={subject.id}
            href={`/study-hub?subject=${encodeURIComponent(subject.id)}`}
            title={`${subject.name} — ${resourceCount} material${resourceCount === 1 ? '' : 's'}`}
            className={`subject-chip ${visual.chipClass} inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border-[1.5px] px-3.5 text-xs font-bold transition`}
          >
            <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{visual.shortLabel}</span>
            <span className="editorial-count-pill rounded-full px-1.5 py-0.5 text-xs font-extrabold tabular-nums leading-none">
              {resourceCount}
            </span>
          </Link>
        ))}
        {requestChip}
      </section>
    );
  }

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
          {available.map(({ subject, resourceCount, visual }) => (
            <Link
              key={subject.id}
              href={`/study-hub?subject=${encodeURIComponent(subject.id)}`}
              title={`${subject.name} — ${resourceCount} material${resourceCount === 1 ? '' : 's'}`}
              className={`subject-chip ${visual.chipClass} inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border-[1.5px] px-3.5 text-xs font-bold transition`}
            >
              <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{visual.shortLabel}</span>
              <span className="editorial-count-pill rounded-full px-1.5 py-0.5 text-xs font-extrabold tabular-nums leading-none">
                {resourceCount}
              </span>
            </Link>
          ))}
          <div aria-hidden="true" className="marquee-clone flex items-center gap-2">
            {available.map(({ subject, resourceCount, visual }) => (
              <span
                key={`dup-${subject.id}`}
                className={`subject-chip ${visual.chipClass} inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border-[1.5px] px-3.5 text-xs font-bold`}
              >
                <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{visual.shortLabel}</span>
                <span className="editorial-count-pill rounded-full px-1.5 py-0.5 text-xs font-extrabold tabular-nums leading-none">
                  {resourceCount}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {requestChip}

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
