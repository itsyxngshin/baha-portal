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
      photo: r.photo_url ?? undefined,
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