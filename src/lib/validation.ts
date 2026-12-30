import { z } from 'zod';
import {
  BRANCH_CODES,
  COMMUNITY_CATEGORIES,
  POST_TYPES,
  RESOURCE_TYPES,
  WORK_MODES,
  isValidYearSemester,
} from './constants';
import { isSafeHttpsUrl } from './url';

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const safeHttpsUrlSchema = z
  .string()
  .trim()
  .min(1, 'URL is required')
  .refine(isSafeHttpsUrl, 'URL must start with https://');

export const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : null))
  .refine(
    (value) => value === null || safeHttpsUrlSchema.safeParse(value).success,
    'URL must start with https://'
  );

export const safeWhatsappUrlSchema = z
  .string()
  .trim()
  .refine((value) => {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.hostname === 'chat.whatsapp.com' && parsed.pathname.length > 1) {
        return true;
      }
      if (
        parsed.hostname === 'whatsapp.com' &&
        parsed.pathname.startsWith('/channel/') &&
        parsed.pathname.length > '/channel/'.length
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, 'Use a valid https://chat.whatsapp.com/... or https://whatsapp.com/channel/... link');

export const optionalWhatsappUrlSchema = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : null))
  .refine(
    (value) => value === null || safeWhatsappUrlSchema.safeParse(value).success,
    'Use a valid https://chat.whatsapp.com/... or https://whatsapp.com/channel/... link'
  );

export function sanitizeMarkdownHref(href: string | undefined): string {
  if (!href) return '';
  const trimmed = href.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export const studySubjectSchema = z.object({
  name: z.string().trim().min(2, 'Subject name is required').max(120),
  code: z
    .string()
    .trim()
    .max(30)
    .optional()
    .transform((v) => (v ? v : null)),
});

export const studyResourceSchema = z
  .object({
    title: z.string().trim().min(2, 'Title is required').max(160),
    description: z
      .string()
      .trim()
      .max(600)
      .optional()
      .transform((v) => (v ? v : null)),
    branches: z
      .array(z.enum(BRANCH_CODES))
      .min(1, 'Pick at least one branch'),
    year: z.coerce.number().int().min(0).max(4),
    semester: z.coerce.number().int().min(0).max(8),
    subject_id: z.string().uuid('Pick a valid subject'),
    resource_type: z.enum(RESOURCE_TYPES),
    external_url: safeHttpsUrlSchema,
    is_published: z.boolean().default(true),
  })
  .refine((data) => isValidYearSemester(data.year, data.semester), {
    message: 'Semester does not match selected Year (e.g., Year 1 allows Sem 1 or Sem 2).',
    path: ['semester'],
  });

export const internshipSchema = z.object({
  company: z.string().trim().min(2, 'Company name is required').max(100),
  role: z.string().trim().min(2, 'Role is required').max(120),
  description: z.string().trim().min(10, 'Add a short description').max(4000),
  work_mode: z.enum(WORK_MODES),
  location: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v ? v : null)),
  stipend: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => (v ? v : null)),
  duration: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v ? v : null)),
  tags: z
    .array(z.string().trim().toLowerCase().min(1).max(32))
    .max(10)
    .default([]),
  eligible_years: z
    .array(z.coerce.number().int().min(1).max(4))
    .default([]),
  apply_url: safeHttpsUrlSchema,
  deadline: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .refine(
      (v) => v === null || isValidCalendarDate(v),
      'Deadline must be a valid date (YYYY-MM-DD)'
    ),
  status: z.enum(['open', 'closed']).default('open'),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  also_post_alert: z.boolean().optional().default(false),
});

export const communitySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must use lowercase letters, numbers, and hyphens'),
  description: z.string().trim().min(5, 'Description is required').max(300),
  category: z.enum(COMMUNITY_CATEGORIES).default('general'),
  whatsapp_url: optionalWhatsappUrlSchema,
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export const communityPostSchema = z.object({
  community_id: z.string().uuid('Pick a community'),
  internship_id: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .refine(
      (v) => v === null || z.string().uuid().safeParse(v).success,
      'Invalid internship ID'
    ),
  title: z.string().trim().min(3, 'Title is required').max(160),
  body: z.string().trim().min(5, 'Body is required').max(5000),
  post_type: z.enum(POST_TYPES),
  external_url: optionalHttpsUrlSchema,
  is_pinned: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export const siteSettingsSchema = z.object({
  site_name: z.string().trim().min(2).max(60).default('KL Study Hub'),
  main_whatsapp_url: optionalWhatsappUrlSchema,
  announcement_banner: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform((v) => (v ? v : null)),
});

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Current password is required'),
    new_password: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128, 'New password is too long'),
    confirm_password: z.string().min(1, 'Please confirm the new password'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'New password and confirmation do not match.',
    path: ['confirm_password'],
  });
