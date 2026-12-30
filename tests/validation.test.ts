import { describe, expect, it } from 'vitest';
import {
  isValidYearSemester,
  normalizeBranchCode,
  slugify,
} from '@/lib/constants';
import {
  changePasswordSchema,
  internshipSchema,
  safeHttpsUrlSchema,
  safeWhatsappUrlSchema,
  studyResourceSchema,
} from '@/lib/validation';
import { isSafeHttpsUrl } from '@/lib/url';

describe('branch normalization & URL safety', () => {
  it('normalizes legacy display labels to URL-safe branch codes', () => {
    expect(normalizeBranchCode('CS&IT')).toBe('csit');
    expect(normalizeBranchCode('cs & it')).toBe('csit');
    expect(normalizeBranchCode('AI&DS')).toBe('aids');
    expect(normalizeBranchCode('AI & DS')).toBe('aids');
    expect(normalizeBranchCode('CSE')).toBe('cse');
    expect(normalizeBranchCode('All Branches')).toBe('all');
    expect(normalizeBranchCode('BBA')).toBeNull();
  });

  it('creates clean lowercase slugs', () => {
    expect(slugify('Operating Systems & Scheduling')).toBe('operating-systems-scheduling');
  });
});

describe('year and semester integrity', () => {
  it('accepts matching year/semester pairs and 0 wildcards', () => {
    expect(isValidYearSemester(0, 0)).toBe(true);
    expect(isValidYearSemester(0, 3)).toBe(true);
    expect(isValidYearSemester(1, 0)).toBe(true);
    expect(isValidYearSemester(1, 1)).toBe(true);
    expect(isValidYearSemester(1, 2)).toBe(true);
    expect(isValidYearSemester(4, 7)).toBe(true);
    expect(isValidYearSemester(4, 8)).toBe(true);
  });

  it('rejects mismatched year and semester pairs like Year 1 + Sem 7', () => {
    expect(isValidYearSemester(1, 7)).toBe(false);
    expect(isValidYearSemester(2, 1)).toBe(false);
    expect(isValidYearSemester(3, 8)).toBe(false);
    expect(isValidYearSemester(4, 2)).toBe(false);
  });
});

describe('URL safety validators', () => {
  it('allows only https:// URLs and rejects javascript:, data:, and http://', () => {
    expect(safeHttpsUrlSchema.safeParse('https://drive.google.com/file/d/abc/view').success).toBe(true);
    expect(safeHttpsUrlSchema.safeParse('http://example.com/file.pdf').success).toBe(false);
    expect(safeHttpsUrlSchema.safeParse('javascript:alert(1)').success).toBe(false);
    expect(safeHttpsUrlSchema.safeParse('data:text/html,<script>alert(1)</script>').success).toBe(false);
  });

  it('allows both WhatsApp Channel and WhatsApp Group links', () => {
    expect(safeWhatsappUrlSchema.safeParse('https://whatsapp.com/channel/0029VaExample').success).toBe(true);
    expect(safeWhatsappUrlSchema.safeParse('https://chat.whatsapp.com/AbCdEfGhIjK').success).toBe(true);
    expect(safeWhatsappUrlSchema.safeParse('https://whatsapp.com/evil/path').success).toBe(false);
    expect(safeWhatsappUrlSchema.safeParse('http://chat.whatsapp.com/AbCdEfGhIjK').success).toBe(false);
    expect(safeWhatsappUrlSchema.safeParse('javascript:alert(1)').success).toBe(false);
  });

  it('rejects study resource schema with year 1 + sem 7', () => {
    const res = studyResourceSchema.safeParse({
      title: 'OS Notes',
      branches: ['csit'],
      year: 1,
      semester: 7,
      subject_id: '11111111-1111-4111-8111-111111111111',
      resource_type: 'notes',
      external_url: 'https://drive.google.com/file/d/abc/view',
      is_published: true,
    });
    expect(res.success).toBe(false);
  });

  it('validates changePasswordSchema length and confirmation match', () => {
    expect(
      changePasswordSchema.safeParse({
        current_password: 'old-password-123',
        new_password: 'short',
        confirm_password: 'short',
      }).success
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        current_password: 'old-password-123',
        new_password: 'new-strong-password',
        confirm_password: 'different-password',
      }).success
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        current_password: 'old-password-123',
        new_password: 'new-strong-password',
        confirm_password: 'new-strong-password',
      }).success
    ).toBe(true);
  });

  it('isSafeHttpsUrl matches strict https-only rules without Zod', () => {
    expect(isSafeHttpsUrl('https://drive.google.com/file/d/abc/view')).toBe(true);
    expect(isSafeHttpsUrl('http://drive.google.com/file/d/abc/view')).toBe(false);
    expect(isSafeHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpsUrl('')).toBe(false);
    expect(isSafeHttpsUrl(null)).toBe(false);
  });

  it('rejects impossible calendar dates such as 2026-02-31 in internshipSchema', () => {
    const base = {
      company: 'Acme Corp',
      role: 'Software Intern',
      description: 'Build production web features with TypeScript and Next.js.',
      work_mode: 'remote' as const,
      apply_url: 'https://example.com/jobs/123',
    };
    expect(internshipSchema.safeParse({ ...base, deadline: '2026-02-31' }).success).toBe(false);
    expect(internshipSchema.safeParse({ ...base, deadline: '2027-01-31' }).success).toBe(true);
    expect(internshipSchema.safeParse({ ...base, deadline: '' }).success).toBe(true);
  });
});
