import { describe, expect, it } from 'vitest';
import {
  emptyTrackerState,
  readTracker,
  toggleAppliedInState,
  toggleSavedInState,
  writeTracker,
  type StorageLike,
} from '@/lib/tracker';

describe('localStorage internship tracker', () => {
  it('toggles saved and applied states immutably', () => {
    const id = '11111111-1111-4111-8111-111111111111';
    const saved = toggleSavedInState(emptyTrackerState(), id);
    expect(saved.items[id]?.saved).toBe(true);

    const applied = toggleAppliedInState(saved, id, '2026-12-26T18:00:00.000Z');
    expect(applied.items[id]?.applied).toBe(true);
    expect(applied.items[id]?.appliedAt).toBe('2026-12-26T18:00:00.000Z');

    const unsaved = toggleSavedInState(applied, id);
    expect(unsaved.items[id]?.saved).toBe(false);
    expect(unsaved.items[id]?.applied).toBe(true);
  });

  it('never throws when localStorage is blocked or throws QuotaExceededError', () => {
    const blockedStorage: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError: access denied');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };

    expect(readTracker(blockedStorage)).toEqual(emptyTrackerState());
    expect(writeTracker(emptyTrackerState(), blockedStorage)).toBe(false);
  });

  it('recovers cleanly from malformed JSON', () => {
    const badStorage: StorageLike = {
      getItem: () => '{not-valid-json',
      setItem: () => {},
    };
    expect(readTracker(badStorage)).toEqual(emptyTrackerState());
  });
});
