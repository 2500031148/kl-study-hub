'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { getTodayIST } from './dates';
import {
  emptyTrackerState,
  readTracker,
  writeTracker,
  type TrackerState,
} from './tracker';

const listeners = new Set<() => void>();
let memoryState: TrackerState | null = null;
let storageBlockedFlag = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify() {
  for (const listener of listeners) listener();
}

function getTrackerSnapshot(): TrackerState {
  if (memoryState !== null) return memoryState;
  try {
    // Check if localStorage is readable without throwing
    window.localStorage.getItem('__kl_probe__');
    storageBlockedFlag = false;
  } catch {
    storageBlockedFlag = true;
    memoryState = emptyTrackerState();
    return memoryState;
  }
  memoryState = readTracker();
  return memoryState;
}

const serverTrackerSnapshot = emptyTrackerState();

function getStorageBlockedSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  getTrackerSnapshot();
  return storageBlockedFlag;
}

export function useTracker(): {
  tracker: TrackerState;
  storageBlocked: boolean;
  updateTracker: (updater: (current: TrackerState) => TrackerState) => void;
} {
  const tracker = useSyncExternalStore(
    subscribe,
    getTrackerSnapshot,
    () => serverTrackerSnapshot
  );

  const storageBlocked = useSyncExternalStore(
    subscribe,
    getStorageBlockedSnapshot,
    () => false
  );

  const updateTracker = useCallback((updater: (current: TrackerState) => TrackerState) => {
    const current = getTrackerSnapshot();
    const next = updater(current);
    memoryState = next;
    const ok = writeTracker(next);
    if (!ok) storageBlockedFlag = true;
    notify();
  }, []);

  return { tracker, storageBlocked, updateTracker };
}

function noopSubscribe() {
  return () => {};
}

/**
 * Returns today's date in Asia/Kolkata using the student's browser clock after hydration,
 * falling back to `initialTodayIST` during SSR so ISR caches never serve stale open buttons.
 */
export function useTodayIST(initialTodayIST: string): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => getTodayIST(),
    () => initialTodayIST
  );
}
