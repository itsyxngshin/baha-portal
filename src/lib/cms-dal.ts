import 'server-only';
import crypto from 'node:crypto';
import type { TeamMember } from '@/components/TeamRosterModal';
import { TEAM_MEMBERS } from './data';
import { isLiveDbEnabled } from './data-mode';
import {
  dbQuery,
  getDbDialect,
  sql,
  toBool,
  toDbTimestamp,
  toIsoString,
  toJson,
  withTransaction,
} from './db';
import { recordAuditEvent } from './audit';
import type { teamMemberSchema } from './cms-schemas';
import type { z } from 'zod';

export interface PublicNewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  bodyMd: string;
  category: string;
  coverImageUrl: string | null;
  isFeatured: boolean;
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface PublicChangelog {
  id: string;
  version: string;
  slug: string;
  title: string;
  summary: string;
  bodyMd: string;
  releaseType: string;
  releasedAt: string | null;
}

const MOCK_NEWS: PublicNewsPost[] = [
  {
    id: 'mock-news-01',
    slug: 'baha-portal-staging-live',
    title: 'BAHA Client Portal Staging Build Launched',
    excerpt: 'Preview BAHA packages, corridor passability concepts, and pilot onboarding steps.',
    bodyMd: 'Mock news entry for frontend prototyping before `DATA_MODE_NEWS=db` is enabled.',
    category: 'pilot_update',
    coverImageUrl: null,
    isFeatured: true,
    publishedAt: '2026-12-25T00:00:00.000Z',
    seoTitle: null,
    seoDescription: null,
  },
];

const MOCK_CHANGELOGS: PublicChangelog[] = [
  {
    id: 'mock-cl-01',
    version: 'v0.1.0',
    slug: 'v0-1-0-initial-portal-preview',
    title: 'Initial BAHA Client Portal Staging Launch',
    summary: 'Responsive Next.js portal covering overview, project details, team roster, and presale packages.',
    bodyMd: '## Highlights\n- Initial responsive routes deployed on Vercel.\n- Simulated Naga City corridor preview added.',
    releaseType: 'web',
    releasedAt: '2026-12-25T00:00:00.000Z',
  },
];

export async function getPublishedTeamMembers(): Promise<TeamMember[]> {
  if (!isLiveDbEnabled('team')) return TEAM_MEMBERS;

  const { rows } = await dbQuery<{
    id: string;
    name: string;
    role_title: string;
    affiliation: string;
    initials: string;
    photo_url: string | null;
    summary: string;
    bio: string;
    focus_areas: unknown;
    is_published: unknown;
  }>(sql`
    SELECT id, name, role_title, affiliation, initials, photo_url, summary, bio, focus_areas, is_published
    FROM team_members
    WHERE is_published = ${true}
    ORDER BY sort_order ASC, created_at ASC
  `);

  return rows
    .filter((r) => toBool(r.is_published))
    .map((r) => ({
      id: r.id,
      name: r.name,
      role: r.role_title,
      affiliation: r.affiliation,
      initials: r.initials,
      photo: r.photo_url?.trim() || undefined,
      summary: r.summary,
      bio: r.bio,
      focus: toJson<string[]>(r.focus_areas, []),
    }));
}

export async function getPublishedNews(): Promise<PublicNewsPost[]> {
  if (!isLiveDbEnabled('news')) return MOCK_NEWS;

  const { rows } = await dbQuery<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    body_md: string;
    category: string;
    cover_image_url: string | null;
    is_featured: unknown;
    published_at: unknown;
    seo_title: string | null;
    seo_description: string | null;
  }>(sql`
    SELECT id, slug, title, excerpt, body_md, category, cover_image_url,
           is_featured, published_at, seo_title, seo_description
    FROM news_posts
    WHERE status = ${'published'}
    ORDER BY is_featured DESC, published_at DESC
  `);

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    bodyMd: r.body_md,
    category: r.category,
    coverImageUrl: r.cover_image_url,
    isFeatured: toBool(r.is_featured),
    publishedAt: toIsoString(r.published_at),
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
  }));
}

export async function getPublishedChangelogs(): Promise<PublicChangelog[]> {
  if (!isLiveDbEnabled('changelog')) return MOCK_CHANGELOGS;

  const { rows } = await dbQuery<{
    id: string;
    version: string;
    slug: string;
    title: string;
    summary: string;
    body_md: string;
    release_type: string;
    released_at: unknown;
  }>(sql`
    SELECT id, version, slug, title, summary, body_md, release_type, released_at
    FROM changelogs
    WHERE status = ${'published'}
    ORDER BY released_at DESC, created_at DESC
  `);

  return rows.map((r) => ({
    id: r.id,
    version: r.version,
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    bodyMd: r.body_md,
    releaseType: r.release_type,
    releasedAt: toIsoString(r.released_at),
  }));
}

export interface AdminTeamMemberRow {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  affiliation: string;
  initials: string;
  photoUrl: string;
  summary: string;
  bio: string;
  focusAreas: string[];
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string | null;
}

export interface AdminNewsRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  bodyMd: string;
  category: string;
  coverImageUrl: string;
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string | null;
  updatedAt: string | null;
}

export interface AdminChangelogRow {
  id: string;
  version: string;
  slug: string;
  title: string;
  summary: string;
  bodyMd: string;
  releaseType: string;
  status: 'draft' | 'published' | 'archived';
  releasedAt: string | null;
  updatedAt: string | null;
}

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'editor' | 'ops' | 'viewer';
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
}

export async function getPublishedNewsBySlug(
  slug: string
): Promise<PublicNewsPost | null> {
  if (!isLiveDbEnabled('news')) {
    return MOCK_NEWS.find((item) => item.slug === slug) ?? null;
  }

  const { rows } = await dbQuery<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    body_md: string;
    category: string;
    cover_image_url: string | null;
    is_featured: unknown;
    published_at: unknown;
    seo_title: string | null;
    seo_description: string | null;
  }>(sql`
    SELECT id, slug, title, excerpt, body_md, category, cover_image_url,
           is_featured, published_at, seo_title, seo_description
    FROM news_posts
    WHERE slug = ${slug} AND status = ${'published'}
    LIMIT 1
  `);

  const r = rows[0];
  if (!r) return null;

  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    bodyMd: r.body_md,
    category: r.category,
    coverImageUrl: r.cover_image_url,
    isFeatured: toBool(r.is_featured),
    publishedAt: toIsoString(r.published_at),
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
  };
}

export async function listAllTeamMembers(): Promise<AdminTeamMemberRow[]> {
  const { rows } = await dbQuery<{
    id: string;
    slug: string;
    name: string;
    role_title: string;
    affiliation: string;
    initials: string;
    photo_url: string | null;
    summary: string;
    bio: string;
    focus_areas: unknown;
    sort_order: number;
    is_published: unknown;
    updated_at: unknown;
  }>(sql`
    SELECT id, slug, name, role_title, affiliation, initials, photo_url,
           summary, bio, focus_areas, sort_order, is_published, updated_at
    FROM team_members
    ORDER BY sort_order ASC, created_at ASC
  `);

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    roleTitle: r.role_title,
    affiliation: r.affiliation,
    initials: r.initials,
    photoUrl: r.photo_url ?? '',
    summary: r.summary,
    bio: r.bio,
    focusAreas: toJson<string[]>(r.focus_areas, []),
    sortOrder: Number(r.sort_order ?? 0),
    isPublished: toBool(r.is_published),
    updatedAt: toIsoString(r.updated_at),
  }));
}

export async function listAllNewsPosts(): Promise<AdminNewsRow[]> {
  const { rows } = await dbQuery<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    body_md: string;
    category: string;
    cover_image_url: string | null;
    status: 'draft' | 'published' | 'archived';
    is_featured: unknown;
    seo_title: string | null;
    seo_description: string | null;
    published_at: unknown;
    updated_at: unknown;
  }>(sql`
    SELECT id, slug, title, excerpt, body_md, category, cover_image_url,
           status, is_featured, seo_title, seo_description, published_at, updated_at
    FROM news_posts
    ORDER BY created_at DESC
  `);

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    bodyMd: r.body_md,
    category: r.category,
    coverImageUrl: r.cover_image_url ?? '',
    status: r.status,
    isFeatured: toBool(r.is_featured),
    seoTitle: r.seo_title ?? '',
    seoDescription: r.seo_description ?? '',
    publishedAt: toIsoString(r.published_at),
    updatedAt: toIsoString(r.updated_at),
  }));
}

export async function listAllChangelogs(): Promise<AdminChangelogRow[]> {
  const { rows } = await dbQuery<{
    id: string;
    version: string;
    slug: string;
    title: string;
    summary: string;
    body_md: string;
    release_type: string;
    status: 'draft' | 'published' | 'archived';
    released_at: unknown;
    updated_at: unknown;
  }>(sql`
    SELECT id, version, slug, title, summary, body_md, release_type,
           status, released_at, updated_at
    FROM changelogs
    ORDER BY released_at DESC, created_at DESC
  `);

  return rows.map((r) => ({
    id: r.id,
    version: r.version,
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    bodyMd: r.body_md,
    releaseType: r.release_type,
    status: r.status,
    releasedAt: toIsoString(r.released_at),
    updatedAt: toIsoString(r.updated_at),
  }));
}

export async function listAllUsers(): Promise<AdminUserRow[]> {
  const { rows } = await dbQuery<{
    id: string;
    email: string;
    name: string;
    role: 'super_admin' | 'editor' | 'ops' | 'viewer';
    is_active: unknown;
    last_login_at: unknown;
    created_at: unknown;
  }>(sql`
    SELECT id, email, name, role, is_active, last_login_at, created_at
    FROM users
    ORDER BY created_at ASC
  `);

  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    name: r.name,
    role: r.role,
    isActive: toBool(r.is_active),
    lastLoginAt: toIsoString(r.last_login_at),
    createdAt: toIsoString(r.created_at),
  }));
}

// Example atomic CMS write + audit log entry (call from a role-verified Server Action)
export async function createTeamMemberWithAudit(
  input: z.infer<typeof teamMemberSchema>,
  actor: { id: string; email: string; role: string; ip?: string | null; userAgent?: string | null }
): Promise<{ id: string }> {
  const id = crypto.randomUUID();
  const dialect = getDbDialect();
  const now = toDbTimestamp(new Date(), dialect);
  const publishedAt = input.isPublished ? now : null;

  await withTransaction(async (tx) => {
    await tx.query(sql`
      INSERT INTO team_members (
        id, slug, name, role_title, affiliation, initials, photo_url,
        summary, bio, focus_areas, sort_order, is_published,
        published_at, updated_by_user_id, created_at, updated_at
      ) VALUES (
        ${id}, ${input.slug}, ${input.name}, ${input.roleTitle}, ${input.affiliation},
        ${input.initials}, ${input.photoUrl || null}, ${input.summary}, ${input.bio},
        ${JSON.stringify(input.focusAreas)}, ${input.sortOrder}, ${input.isPublished},
        ${publishedAt}, ${actor.id}, ${now}, ${now}
      )
    `);

    await recordAuditEvent(
      {
        actorUserId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'cms.team_member.create',
        entityType: 'team_member',
        entityId: id,
        summary: `Created team profile "${input.name}" (${input.roleTitle}).`,
        beforeState: null,
        afterState: {
          slug: input.slug,
          name: input.name,
          roleTitle: input.roleTitle,
          isPublished: input.isPublished,
        },
        ipAddress: actor.ip,
        userAgent: actor.userAgent,
      },
      tx
    );
  });

  return { id };
}