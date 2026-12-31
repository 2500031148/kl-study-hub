'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { getTodayIST } from './dates';
import {
  emptyStudyPreference,
  readStudyPreference,
  writeStudyPreference,
  type StudyPreference,
} from './preferences';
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

const prefListeners = new Set<() => void>();
let prefMemoryState: StudyPreference | null = null;
let prefStorageBlockedFlag = false;

function subscribePreference(listener: () => void) {
  prefListeners.add(listener);
  return () => {
    prefListeners.delete(listener);
  };
}

function notifyPreference() {
  for (const listener of prefListeners) listener();
}

function getPreferenceSnapshot(): StudyPreference {
  if (prefMemoryState !== null) return prefMemoryState;
  try {
    window.localStorage.getItem('__kl_probe__');
    prefStorageBlockedFlag = false;
  } catch {
    prefStorageBlockedFlag = true;
    prefMemoryState = emptyStudyPreference();
    return prefMemoryState;
  }
  prefMemoryState = readStudyPreference();
  return prefMemoryState;
}

const serverPreferenceSnapshot = emptyStudyPreference();

function getPrefStorageBlockedSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  getPreferenceSnapshot();
  return prefStorageBlockedFlag;
}

export function useStudyPreference(): {
  preference: StudyPreference;
  storageBlocked: boolean;
  savePreference: (next: StudyPreference) => void;
  clearPreference: () => void;
} {
  const preference = useSyncExternalStore(
    subscribePreference,
    getPreferenceSnapshot,
    () => serverPreferenceSnapshot
  );

  const storageBlocked = useSyncExternalStore(
    subscribePreference,
    getPrefStorageBlockedSnapshot,
    () => false
  );

  const savePreference = useCallback((next: StudyPreference) => {
    prefMemoryState = next;
    const ok = writeStudyPreference(next);
    if (!ok) prefStorageBlockedFlag = true;
    notifyPreference();
  }, []);

  const clearPreference = useCallback(() => {
    const empty = emptyStudyPreference();
    prefMemoryState = empty;
    const ok = writeStudyPreference(empty);
    if (!ok) prefStorageBlockedFlag = true;
    notifyPreference();
  }, []);

  return { preference, storageBlocked, savePreference, clearPreference };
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
