export const TRACKER_STORAGE_KEY = 'kl_study_hub_internship_tracker_v1';

export interface TrackerEntry {
  saved: boolean;
  applied: boolean;
  appliedAt?: string;
}

export interface TrackerState {
  version: 1;
  items: Record<string, TrackerEntry>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function emptyTrackerState(): TrackerState {
  return { version: 1, items: {} };
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readTracker(storage: StorageLike | null = getDefaultStorage()): TrackerState {
  if (!storage) return emptyTrackerState();
  try {
    const raw = storage.getItem(TRACKER_STORAGE_KEY);
    if (!raw) return emptyTrackerState();
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      (parsed as TrackerState).version !== 1 ||
      typeof (parsed as TrackerState).items !== 'object' ||
      (parsed as TrackerState).items === null
    ) {
      return emptyTrackerState();
    }
    return parsed as TrackerState;
  } catch {
    return emptyTrackerState();
  }
}

export function writeTracker(
  state: TrackerState,
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function toggleSavedInState(state: TrackerState, id: string): TrackerState {
  const prev = state.items[id] ?? { saved: false, applied: false };
  const nextEntry: TrackerEntry = { ...prev, saved: !prev.saved };
  const nextItems = { ...state.items };
  if (!nextEntry.saved && !nextEntry.applied) {
    delete nextItems[id];
  } else {
    nextItems[id] = nextEntry;
  }
  return { version: 1, items: nextItems };
}

export function toggleAppliedInState(
  state: TrackerState,
  id: string,
  nowIso: string = new Date().toISOString()
): TrackerState {
  const prev = state.items[id] ?? { saved: false, applied: false };
  const applied = !prev.applied;
  const nextEntry: TrackerEntry = applied
    ? { ...prev, applied: true, appliedAt: nowIso }
    : { saved: prev.saved, applied: false };
  const nextItems = { ...state.items };
  if (!nextEntry.saved && !nextEntry.applied) {
    delete nextItems[id];
  } else {
    nextItems[id] = nextEntry;
  }
  return { version: 1, items: nextItems };
}

export function removeTrackedInState(state: TrackerState, id: string): TrackerState {
  const nextItems = { ...state.items };
  delete nextItems[id];
  return { version: 1, items: nextItems };
}
