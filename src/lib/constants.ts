export const BRANCH_CODES = [
  'all',
  'cse',
  'csit',
  'aids',
  'ece',
  'eee',
  'me',
  'ce',
  'bt',
] as const;

export type BranchCode = (typeof BRANCH_CODES)[number];

export const BRANCH_LABELS: Record<BranchCode, string> = {
  all: 'All Branches',
  cse: 'CSE',
  csit: 'CS&IT',
  aids: 'AI&DS',
  ece: 'ECE',
  eee: 'EEE',
  me: 'ME',
  ce: 'CE',
  bt: 'BT',
};

const BRANCH_ALIASES: Record<string, BranchCode> = {
  all: 'all',
  'all branches': 'all',
  common: 'all',
  shared: 'all',
  cse: 'cse',
  csit: 'csit',
  'cs&it': 'csit',
  'cs & it': 'csit',
  'cs-it': 'csit',
  aids: 'aids',
  'ai&ds': 'aids',
  'ai & ds': 'aids',
  'ai-ds': 'aids',
  ece: 'ece',
  eee: 'eee',
  me: 'me',
  ce: 'ce',
  bt: 'bt',
};

export function normalizeBranchCode(raw: string): BranchCode | null {
  const key = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  return BRANCH_ALIASES[key] ?? null;
}

export const YEAR_OPTIONS = [
  { value: 0, label: 'All Years' },
  { value: 1, label: 'Year 1' },
  { value: 2, label: 'Year 2' },
  { value: 3, label: 'Year 3' },
  { value: 4, label: 'Year 4' },
] as const;

export const SEMESTER_OPTIONS = [
  { value: 0, label: 'All Semesters' },
  { value: 1, label: 'Sem 1 (Odd)' },
  { value: 2, label: 'Sem 2 (Even)' },
  { value: 3, label: 'Sem 3 (Odd)' },
  { value: 4, label: 'Sem 4 (Even)' },
  { value: 5, label: 'Sem 5 (Odd)' },
  { value: 6, label: 'Sem 6 (Even)' },
  { value: 7, label: 'Sem 7 (Odd)' },
  { value: 8, label: 'Sem 8 (Even)' },
] as const;

export function getSemesterLabel(sem: number): string {
  return SEMESTER_OPTIONS.find((s) => s.value === sem)?.label ?? `Sem ${sem}`;
}

export function isValidYearSemester(year: number, semester: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(semester)) return false;
  if (year < 0 || year > 4 || semester < 0 || semester > 8) return false;
  if (year === 0) return true;
  if (semester === 0) return true;
  return semester === year * 2 - 1 || semester === year * 2;
}

export const RESOURCE_TYPES = ['notes', 'pyq', 'lab', 'syllabus', 'roadmap'] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  notes: 'Notes',
  pyq: 'PYQs',
  lab: 'Lab Manual',
  syllabus: 'Syllabus',
  roadmap: 'Roadmap',
};

export const WORK_MODES = ['remote', 'onsite', 'hybrid'] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: 'Remote',
  onsite: 'On-site',
  hybrid: 'Hybrid',
};

export const COMMUNITY_CATEGORIES = ['career', 'academics', 'tech', 'general'] as const;
export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number];

export const POST_TYPES = ['announcement', 'resource', 'roadmap', 'internship_alert'] as const;
export type PostType = (typeof POST_TYPES)[number];

export const POST_TYPE_LABELS: Record<PostType, string> = {
  announcement: 'Announcement',
  resource: 'Resource',
  roadmap: 'Roadmap',
  internship_alert: 'Internship Alert',
};

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
