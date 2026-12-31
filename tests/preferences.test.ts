import { describe, expect, it } from 'vitest';
import {
  PREFERENCES_STORAGE_KEY,
  emptyStudyPreference,
  getPreferenceMatchScore,
  normalizeStudyPreference,
  readStudyPreference,
  sortByStudyPreference,
  writeStudyPreference,
  type RemovableStorageLike,
} from '@/lib/preferences';
import type { StudyResource } from '@/lib/types';

function makeMemoryStorage(): RemovableStorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function makeResource(
  id: string,
  branches: StudyResource['branches'],
  semester: number
): Pick<StudyResource, 'id' | 'branches' | 'semester'> {
  return { id, branches, semester };
}

describe('study preferences storage', () => {
  it('saves, reads, normalizes, and clears branch and semester safely', () => {
    const storage = makeMemoryStorage();
    const pref = normalizeStudyPreference('cse', '3');
    expect(writeStudyPreference(pref, storage)).toBe(true);
    expect(readStudyPreference(storage)).toEqual({ version: 1, branch: 'cse', semester: 3 });

    expect(writeStudyPreference(emptyStudyPreference(), storage)).toBe(true);
    expect(storage.store.has(PREFERENCES_STORAGE_KEY)).toBe(false);
    expect(readStudyPreference(storage)).toEqual({ version: 1, branch: null, semester: null });
  });

  it('rejects invalid stored values and handles blocked storage gracefully', () => {
    const storage = makeMemoryStorage();
    storage.store.set(PREFERENCES_STORAGE_KEY, '{bad json');
    expect(readStudyPreference(storage)).toEqual(emptyStudyPreference());

    storage.store.set(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ version: 1, branch: 'all', semester: 99 })
    );
    expect(readStudyPreference(storage)).toEqual(emptyStudyPreference());

    const blocked: RemovableStorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readStudyPreference(blocked)).toEqual(emptyStudyPreference());
    expect(writeStudyPreference(normalizeStudyPreference('ece', 4), blocked)).toBe(false);
  });
});

describe('study preference matching & ordering', () => {
  it('scores direct matches above shared wildcards and non-matches', () => {
    const pref = normalizeStudyPreference('cse', 3);
    expect(getPreferenceMatchScore(makeResource('1', ['cse'], 3), pref)).toBe(2);
    expect(getPreferenceMatchScore(makeResource('2', ['all'], 3), pref)).toBe(1);
    expect(getPreferenceMatchScore(makeResource('3', ['cse'], 0), pref)).toBe(1);
    expect(getPreferenceMatchScore(makeResource('4', ['ece'], 3), pref)).toBe(0);
    expect(getPreferenceMatchScore(makeResource('5', ['cse'], 1), pref)).toBe(0);
  });

  it('places matching resources first while keeping relative order within each group', () => {
    const pref = normalizeStudyPreference('cse', 3);
    const items = [
      makeResource('other-new', ['ece'], 5),
      makeResource('shared', ['all'], 3),
      makeResource('direct-1', ['cse'], 3),
      makeResource('other-old', ['me'], 1),
      makeResource('direct-2', ['cse', 'csit'], 3),
    ];

    const sorted = sortByStudyPreference(items, pref, (item) => item);
    expect(sorted.map((item) => item.id)).toEqual([
      'direct-1',
      'direct-2',
      'shared',
      'other-new',
      'other-old',
    ]);
  });

  it('keeps original order when no preference is set', () => {
    const items = [makeResource('a', ['ece'], 5), makeResource('b', ['cse'], 3)];
    const sorted = sortByStudyPreference(items, emptyStudyPreference(), (item) => item);
    expect(sorted.map((item) => item.id)).toEqual(['a', 'b']);
  });
});
