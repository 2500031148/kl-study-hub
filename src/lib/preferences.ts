import { BRANCH_CODES, type BranchCode } from './constants';
import type { StorageLike } from './tracker';
import type { StudyResource } from './types';

export const PREFERENCES_STORAGE_KEY = 'kl_study_hub_study_prefs_v1';

export type SpecificBranchCode = Exclude<BranchCode, 'all'>;

export interface StudyPreference {
  version: 1;
  branch: SpecificBranchCode | null;
  semester: number | null;
}

export interface RemovableStorageLike extends StorageLike {
  removeItem?(key: string): void;
}

const SPECIFIC_BRANCH_SET = new Set<string>(
  BRANCH_CODES.filter((code): code is SpecificBranchCode => code !== 'all')
);

export function emptyStudyPreference(): StudyPreference {
  return { version: 1, branch: null, semester: null };
}

export function hasStudyPreference(pref: StudyPreference): boolean {
  return pref.branch !== null || pref.semester !== null;
}

function getDefaultStorage(): RemovableStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function normalizeStudyPreference(
  branch: string | null | undefined,
  semester: number | string | null | undefined
): StudyPreference {
  const cleanedBranch =
    typeof branch === 'string' && SPECIFIC_BRANCH_SET.has(branch)
      ? (branch as SpecificBranchCode)
      : null;

  const parsedSem =
    typeof semester === 'number'
      ? semester
      : typeof semester === 'string' && semester.trim() !== ''
        ? Number(semester)
        : NaN;

  const cleanedSemester =
    Number.isInteger(parsedSem) && parsedSem >= 1 && parsedSem <= 8 ? parsedSem : null;

  return {
    version: 1,
    branch: cleanedBranch,
    semester: cleanedSemester,
  };
}

export function readStudyPreference(
  storage: RemovableStorageLike | null = getDefaultStorage()
): StudyPreference {
  if (!storage) return emptyStudyPreference();
  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return emptyStudyPreference();
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      (parsed as { version?: unknown }).version !== 1
    ) {
      return emptyStudyPreference();
    }
    const record = parsed as { branch?: unknown; semester?: unknown };
    return normalizeStudyPreference(
      typeof record.branch === 'string' ? record.branch : null,
      typeof record.semester === 'number' ? record.semester : null
    );
  } catch {
    return emptyStudyPreference();
  }
}

export function writeStudyPreference(
  pref: StudyPreference,
  storage: RemovableStorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    if (!hasStudyPreference(pref)) {
      if (typeof storage.removeItem === 'function') {
        storage.removeItem(PREFERENCES_STORAGE_KEY);
      } else {
        storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(emptyStudyPreference()));
      }
      return true;
    }
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(pref));
    return true;
  } catch {
    return false;
  }
}

/**
 * Scores how closely a resource matches the student's saved branch/semester preference:
 * - 2: direct match on all selected fields
 * - 1: matches via shared wildcard (`branches` includes `'all'` or `semester === 0`)
 * - 0: does not match (or no preference saved)
 */
export function getPreferenceMatchScore(
  resource: Pick<StudyResource, 'branches' | 'semester'>,
  pref: StudyPreference
): 0 | 1 | 2 {
  if (!hasStudyPreference(pref)) return 0;

  let hasWildcard = false;

  if (pref.branch !== null) {
    if (resource.branches.includes(pref.branch)) {
      // direct match
    } else if (resource.branches.includes('all')) {
      hasWildcard = true;
    } else {
      return 0;
    }
  }

  if (pref.semester !== null) {
    if (resource.semester === pref.semester) {
      // direct match
    } else if (resource.semester === 0) {
      hasWildcard = true;
    } else {
      return 0;
    }
  }

  return hasWildcard ? 1 : 2;
}

/**
 * Stable sort placing resources that match the saved preference first
 * (direct matches before shared wildcards before others), keeping original order within each group.
 */
export function sortByStudyPreference<T>(
  items: T[],
  pref: StudyPreference,
  getResource: (item: T) => Pick<StudyResource, 'branches' | 'semester'>
): T[] {
  if (!hasStudyPreference(pref)) return items;
  return [...items].sort(
    (a, b) =>
      getPreferenceMatchScore(getResource(b), pref) -
      getPreferenceMatchScore(getResource(a), pref)
  );
}
