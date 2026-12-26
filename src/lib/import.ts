import { parse } from 'csv-parse/sync';
import {
  RESOURCE_TYPES,
  type BranchCode,
  type ResourceType,
  isValidYearSemester,
  normalizeBranchCode,
  slugify,
} from './constants';
import { safeHttpsUrlSchema } from './validation';

export interface ParsedResourceRow {
  line: number;
  title: string;
  description: string | null;
  branches: BranchCode[];
  year: number;
  semester: number;
  subjectName: string;
  subjectSlug: string;
  subjectCode: string | null;
  resourceType: ResourceType;
  externalUrl: string;
}

export interface ResourceRowError {
  line: number;
  reason: string;
}

export interface ResourceImportParseResult {
  valid: ParsedResourceRow[];
  duplicatesSkipped: number;
  errors: ResourceRowError[];
}

export function parseAndValidateResourceRows(csvText: string): ResourceImportParseResult {
  const records = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as Array<Record<string, string>>;

  const seenKeys = new Set<string>();
  const valid: ParsedResourceRow[] = [];
  const errors: ResourceRowError[] = [];
  let duplicatesSkipped = 0;

  records.forEach((row, index) => {
    const line = index + 2; // +1 for header row, +1 for 1-based line numbers
    const title = (row.title ?? '').trim();
    const description = (row.description ?? '').trim() || null;
    const rawBranches = (row.branches ?? '')
      .split(/[|,;]/)
      .map((part) => part.trim())
      .filter(Boolean);
    const subjectName = (row.subject ?? '').trim();
    const subjectCode = (row.subject_code ?? '').trim() || null;
    const resourceTypeRaw = (row.resource_type ?? '').trim().toLowerCase();
    const externalUrl = (row.external_url ?? '').trim();
    const year = Number(row.year ?? '0');
    const semester = Number(row.semester ?? '0');

    if (!title) {
      errors.push({ line, reason: 'Missing title' });
      return;
    }

    if (rawBranches.length === 0) {
      errors.push({ line, reason: 'Missing branches' });
      return;
    }

    const branches: BranchCode[] = [];
    for (const raw of rawBranches) {
      const code = normalizeBranchCode(raw);
      if (!code) {
        errors.push({ line, reason: `Unknown B.Tech branch "${raw}"` });
        return;
      }
      if (!branches.includes(code)) {
        branches.push(code);
      }
    }

    if (!isValidYearSemester(year, semester)) {
      errors.push({ line, reason: `Invalid year/semester pair (${row.year}, ${row.semester})` });
      return;
    }

    if (!subjectName) {
      errors.push({ line, reason: 'Missing subject name' });
      return;
    }

    const subjectSlug = slugify(subjectName);
    if (!subjectSlug) {
      errors.push({ line, reason: `Invalid subject name "${subjectName}"` });
      return;
    }

    if (!(RESOURCE_TYPES as readonly string[]).includes(resourceTypeRaw)) {
      errors.push({ line, reason: `Invalid resource_type "${row.resource_type}"` });
      return;
    }

    const urlResult = safeHttpsUrlSchema.safeParse(externalUrl);
    if (!urlResult.success) {
      errors.push({ line, reason: `Unsafe or invalid external_url "${externalUrl}"` });
      return;
    }

    const dedupeKey = `${title}|||${urlResult.data}`;
    if (seenKeys.has(dedupeKey)) {
      duplicatesSkipped += 1;
      return;
    }
    seenKeys.add(dedupeKey);

    valid.push({
      line,
      title,
      description,
      branches,
      year,
      semester,
      subjectName,
      subjectSlug,
      subjectCode,
      resourceType: resourceTypeRaw as ResourceType,
      externalUrl: urlResult.data,
    });
  });

  return { valid, duplicatesSkipped, errors };
}
