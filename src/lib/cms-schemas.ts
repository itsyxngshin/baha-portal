import { z } from 'zod';

const safeAssetUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (val === '') return true;
      if (val.startsWith('/')) return !val.startsWith('//');
      try {
        return new URL(val).protocol === 'https:';
      } catch {
        return false;
      }
    },
    { error: 'Use a relative path (/images/...) or an https:// URL.' }
  );

export const USER_ROLES = ['super_admin', 'editor', 'ops', 'viewer'] as const;
export const CONTENT_STATUSES = ['draft', 'published', 'archived'] as const;
export const NEWS_CATEGORIES = [
  'announcement',
  'pilot_update',
  'partnership',
  'advisory',
  'press',
] as const;
export const RELEASE_TYPES = [
  'major',
  'minor',
  'patch',
  'pilot',
  'web',
  'mobile',
  'hardware',
] as const;

export const teamMemberSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, { error: 'Slug must use lowercase letters, numbers, and hyphens.' }).min(2).max(80),
  name: z.string().trim().min(2).max(120),
  roleTitle: z.string().trim().min(2).max(160),
  affiliation: z.string().trim().min(2).max(180),
  initials: z.string().trim().min(1).max(4).transform((s) => s.toUpperCase()),
  photoUrl: safeAssetUrl.optional().default(''),
  summary: z.string().trim().min(10).max(400),
  bio: z.string().trim().min(10).max(2000),
  focusAreas: z.array(z.string().trim().min(2).max(100)).min(1).max(8),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const newsPostSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).min(3).max(160),
  title: z.string().trim().min(4).max(200),
  excerpt: z.string().trim().min(10).max(400),
  bodyMd: z.string().trim().min(20).max(25000),
  category: z.enum(NEWS_CATEGORIES),
  coverImageUrl: safeAssetUrl.optional().default(''),
  status: z.enum(CONTENT_STATUSES),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().trim().max(70).optional().default(''),
  seoDescription: z.string().trim().max(180).optional().default(''),
});

export const changelogSchema = z.object({
  version: z.string().trim().regex(/^v?\d+\.\d+\.\d+(-[a-z0-9.]+)?$/i, { error: 'Use semver format (e.g., v0.2.0).' }).max(32),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).min(3).max(120),
  title: z.string().trim().min(4).max(200),
  summary: z.string().trim().min(10).max(400),
  bodyMd: z.string().trim().min(20).max(25000),
  releaseType: z.enum(RELEASE_TYPES),
  status: z.enum(CONTENT_STATUSES),
  releasedAt: z.string().trim().optional().default(''),
});

export const createAccountSchema = z.object({
  name: z.string().trim().min(2, { error: 'Enter a full name.' }).max(120),
  email: z.email({ error: 'Enter a valid email address.' }).trim().max(160).transform((e) => e.toLowerCase()),
  role: z.enum(USER_ROLES),
  password: z
    .string()
    .min(12, { error: 'Password must be at least 12 characters.' })
    .max(128),
});

export const updateAccountSchema = z.object({
  id: z.string().trim().min(1),
  role: z.enum(USER_ROLES),
  isActive: z.boolean(),
});