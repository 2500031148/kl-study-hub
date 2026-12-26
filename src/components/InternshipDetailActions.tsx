'use client';

import { useEffect, useState } from 'react';
import { getTodayIST, isInternshipExpired } from '@/lib/dates';
import {
  emptyTrackerState,
  readTracker,
  toggleAppliedInState,
  toggleSavedInState,
  writeTracker,
  type TrackerState,
} from '@/lib/tracker';
import { safeHttpsUrlSchema } from '@/lib/validation';
import { BookmarkIcon, CheckCircleIcon, ExternalLinkIcon } from './Icons';

export function InternshipDetailActions({
  id,
  applyUrl,
  deadline,
  status,
  initialTodayIST,
}: {
  id: string;
  applyUrl: string;
  deadline: string | null;
  status: 'open' | 'closed';
  initialTodayIST: string;
}) {
  const [todayIST, setTodayIST] = useState(initialTodayIST);
  const [tracker, setTracker] = useState<TrackerState>(() => emptyTrackerState());
  const [promptApplied, setPromptApplied] = useState(false);
  const [storageBlocked, setStorageBlocked] = useState(false);

  useEffect(() => {
    setTodayIST(getTodayIST());
    setTracker(readTracker());
  }, []);

  const expired = isInternshipExpired(deadline, status, todayIST);
  const safeApplyUrl = safeHttpsUrlSchema.safeParse(applyUrl).success ? applyUrl : null;
  const entry = tracker.items[id] ?? { saved: false, applied: false };

  function persist(next: TrackerState) {
    setTracker(next);
    const ok = writeTracker(next);
    if (!ok) setStorageBlocked(true);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        {expired ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center rounded-xl bg-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600"
          >
            {status === 'closed' ? 'Applications Closed' : 'Deadline Passed'}
          </button>
        ) : safeApplyUrl ? (
          <a
            href={safeApplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (!entry.applied) setPromptApplied(true);
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-900"
          >
            Apply Externally
            <ExternalLinkIcon className="h-4 w-4" />
          </a>
        ) : (
          <span className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600">
            Application link unavailable
          </span>
        )}

        <button
          type="button"
          onClick={() => persist(toggleSavedInState(tracker, id))}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition ${
            entry.saved
              ? 'border-rose-300 bg-rose-50 text-rose-800'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
          }`}
        >
          <BookmarkIcon filled={entry.saved} className="h-4 w-4" />
          {entry.saved ? 'Saved' : 'Save'}
        </button>

        <button
          type="button"
          onClick={() => {
            persist(toggleAppliedInState(tracker, id));
            setPromptApplied(false);
          }}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition ${
            entry.applied
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
          }`}
        >
          <CheckCircleIcon className="h-4 w-4" />
          {entry.applied ? 'Applied' : 'Mark Applied'}
        </button>
      </div>

      {promptApplied && !entry.applied ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          <span>Finished submitting the form? Track it on this device.</span>
          <button
            type="button"
            onClick={() => {
              persist(toggleAppliedInState(tracker, id));
              setPromptApplied(false);
            }}
            className="rounded-lg bg-emerald-700 px-3 py-1 font-semibold text-white hover:bg-emerald-800"
          >
            Yes, mark as Applied
          </button>
        </div>
      ) : null}

      <p className="text-[11px] text-slate-500">
        {storageBlocked
          ? 'Browser storage is blocked — tracking stays in memory for this visit only.'
          : 'Deadlines are checked against India time (IST). Saved & Applied states stay on this device only.'}
      </p>
    </div>
  );
}
