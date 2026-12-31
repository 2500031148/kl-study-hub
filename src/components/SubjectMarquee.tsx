'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { StudySubject } from '@/lib/types';
import { getSubjectVisual } from '@/lib/subjectVisuals';
import { SubjectIcon } from './SubjectIcon';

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

export function SubjectMarquee({ subjects }: { subjects: StudySubject[] }) {
  const [paused, setPaused] = useState(false);

  if (subjects.length === 0) return null;

  const items = subjects.map((subject) => ({
    subject,
    visual: getSubjectVisual(subject),
  }));

  return (
    <section
      aria-label="Browse B.Tech subjects"
      className="subject-marquee-shell relative flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-2.5 py-2"
    >
      <div
        className={`subject-marquee-viewport min-w-0 flex-1 overflow-x-auto lg:overflow-hidden ${
          paused ? 'is-paused' : ''
        }`}
      >
        <div className="subject-marquee-track flex w-max items-center gap-2">
          {items.map(({ subject, visual }) => (
            <Link
              key={subject.id}
              href={`/study-hub?subject=${encodeURIComponent(subject.id)}`}
              title={subject.code ? `${subject.name} (${subject.code})` : subject.name}
              className={`subject-chip ${visual.chipClass} inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition`}
            >
              <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{visual.shortLabel}</span>
            </Link>
          ))}
          {/* Decorative duplicate copy for seamless loop when motion is enabled */}
          <div aria-hidden="true" className="marquee-clone flex items-center gap-2">
            {items.map(({ subject, visual }) => (
              <span
                key={`dup-${subject.id}`}
                className={`subject-chip ${visual.chipClass} inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold`}
              >
                <SubjectIcon category={visual.category} className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{visual.shortLabel}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* WCAG 2.2.2 Pause/Play control — switches label cleanly without aria-pressed */}
      <button
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        aria-label={paused ? 'Play subject ticker' : 'Pause subject ticker'}
        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
        <span className="hidden sm:inline">{paused ? 'Play' : 'Pause'}</span>
      </button>
    </section>
  );
}
