'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { hashPassword } from 'better-auth/crypto';
import { requireRole } from '@/lib/auth-guard';
import { recordAuditEvent } from '@/lib/audit';
import {
  changelogSchema,
  createAccountSchema,
  newsPostSchema,
  teamMemberSchema,
  updateAccountSchema,
} from '@/lib/cms-schemas';
import { sql, toBool, toDbTimestamp, withTransaction } from '@/lib/db';

export interface CmsActionResult {
  status: 'idle' | 'success' | 'error';
  message?: string;
}

function firstError(issues: { path: PropertyKey[]; message: string }[]): string {
  const issue = issues[0];
  if (!issue) return 'Validation failed.';
  const field = issue.path.length > 0 ? `${String(issue.path[0])}: ` : '';
  return `${field}${issue.message}`;
}

/* ==================== TEAM MEMBERS ==================== */

export async function saveTeamMemberAction(
  _prev: CmsActionResult,
  formData: FormData
): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin', 'editor']);

  const id = String(formData.get('id') ?? '').trim();
  const focusLines = String(formData.get('focusAreas') ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed = teamMemberSchema.safeParse({
    slug: formData.get('slug'),
    name: formData.get('name'),
    roleTitle: formData.get('roleTitle'),
    affiliation: formData.get('affiliation'),
    initials: formData.get('initials'),
    photoUrl: formData.get('photoUrl') ?? '',
    summary: formData.get('summary'),
    bio: formData.get('bio'),
    focusAreas: focusLines,
    sortOrder: formData.get('sortOrder') ?? 0,
    isPublished: formData.get('isPublished') === 'on',
  });

  if (!parsed.success) {
    return { status: 'error', message: firstError(parsed.error.issues) };
  }

  const data = parsed.data;

  try {
    await withTransaction(async (tx) => {
      const now = toDbTimestamp(new Date(), tx.dialect);
      const publishedAt = data.isPublished ? now : null;

      if (!id) {
        const newId = crypto.randomUUID();
        await tx.query(sql`
          INSERT INTO team_members (
            id, slug, name, role_title, affiliation, initials, photo_url,
            summary, bio, focus_areas, sort_order, is_published,
            published_at, updated_by_user_id, created_at, updated_at
          ) VALUES (
            ${newId}, ${data.slug}, ${data.name}, ${data.roleTitle},
            ${data.affiliation}, ${data.initials}, ${data.photoUrl || null},
            ${data.summary}, ${data.bio}, ${JSON.stringify(data.focusAreas)},
            ${data.sortOrder}, ${data.isPublished}, ${publishedAt},
            ${actor.id}, ${now}, ${now}
          )
        `);

        await recordAuditEvent(
          {
            actorUserId: actor.id,
            actorEmail: actor.email,
            actorRole: actor.role,
            action: 'cms.team_member.create',
            entityType: 'team_member',
            entityId: newId,
            summary: `Created team profile "${data.name}" (${data.roleTitle}).`,
            beforeState: null,
            afterState: {
              slug: data.slug,
              name: data.name,
              roleTitle: data.roleTitle,
              isPublished: data.isPublished,
            },
            ipAddress: actor.ip,
            userAgent: actor.userAgent,
          },
          tx
        );
      } else {
        const existing = await tx.query<{
          slug: string;
          name: string;
          role_title: string;
          is_published: unknown;
        }>(sql`
          SELECT slug, name, role_title, is_published
          FROM team_members WHERE id = ${id} LIMIT 1
        `);

        const before = existing.rows[0];
        if (!before) throw new Error('Team member record not found.');

        await tx.query(sql`
          UPDATE team_members
          SET slug = ${data.slug},
              name = ${data.name},
              role_title = ${data.roleTitle},
              affiliation = ${data.affiliation},
              initials = ${data.initials},
              photo_url = ${data.photoUrl || null},
              summary = ${data.summary},
              bio = ${data.bio},
              focus_areas = ${JSON.stringify(data.focusAreas)},
              sort_order = ${data.sortOrder},
              is_published = ${data.isPublished},
              published_at = COALESCE(published_at, ${publishedAt}),
              updated_by_user_id = ${actor.id},
              updated_at = ${now}
          WHERE id = ${id}
        `);

        const action =
          !toBool(before.is_published) && data.isPublished
            ? 'cms.team_member.publish'
            : 'cms.team_member.update';

        await recordAuditEvent(
          {
            actorUserId: actor.id,
            actorEmail: actor.email,
            actorRole: actor.role,
            action,
            entityType: 'team_member',
            entityId: id,
            summary: `Updated team profile "${data.name}".`,
            beforeState: {
              slug: before.slug,
              name: before.name,
              roleTitle: before.role_title,
              isPublished: toBool(before.is_published),
            },
            afterState: {
              slug: data.slug,
              name: data.name,
              roleTitle: data.roleTitle,
              isPublished: data.isPublished,
            },
            ipAddress: actor.ip,
            userAgent: actor.userAgent,
          },
          tx
        );
      }
    });

    revalidatePath('/team');
    revalidatePath('/admin/team');
    return { status: 'success', message: `Saved team profile "${data.name}".` };
  } catch (err) {
    console.error('saveTeamMemberAction failed:', err);
    return {
      status: 'error',
      message: 'Could not save team member (check that the slug is unique).',
    };
  }
}

export async function deleteTeamMemberAction(
  id: string
): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin', 'editor']);
  if (!id) return { status: 'error', message: 'Missing team member ID.' };

  try {
    await withTransaction(async (tx) => {
      const existing = await tx.query<{ name: string; slug: string }>(sql`
        SELECT name, slug FROM team_members WHERE id = ${id} LIMIT 1
      `);
      const before = existing.rows[0];
      if (!before) throw new Error('Team member not found.');

      await tx.query(sql`DELETE FROM team_members WHERE id = ${id}`);

      await recordAuditEvent(
        {
          actorUserId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: 'cms.team_member.delete',
          entityType: 'team_member',
          entityId: id,
          summary: `Deleted team profile "${before.name}".`,
          beforeState: { name: before.name, slug: before.slug },
          afterState: null,
          ipAddress: actor.ip,
          userAgent: actor.userAgent,
        },
        tx
      );
    });

    revalidatePath('/team');
    revalidatePath('/admin/team');
    return { status: 'success', message: 'Team profile deleted.' };
  } catch (err) {
    console.error('deleteTeamMemberAction failed:', err);
    return { status: 'error', message: 'Could not delete team profile.' };
  }
}

/* ==================== NEWS POSTS ==================== */

export async function saveNewsPostAction(
  _prev: CmsActionResult,
  formData: FormData
): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin', 'editor', 'ops']);
  const id = String(formData.get('id') ?? '').trim();

  // RBAC: ops role can create drafts only
  if (actor.role === 'ops' && id) {
    return {
      status: 'error',
      message: 'Ops role can create new drafts only; ask an editor to modify or publish.',
    };
  }

  const parsed = newsPostSchema.safeParse({
    slug: formData.get('slug'),
    title: formData.get('title'),
    excerpt: formData.get('excerpt'),
    bodyMd: formData.get('bodyMd'),
    category: formData.get('category'),
    coverImageUrl: formData.get('coverImageUrl') ?? '',
    status: actor.role === 'ops' ? 'draft' : formData.get('status'),
    isFeatured: actor.role === 'ops' ? false : formData.get('isFeatured') === 'on',
    seoTitle: formData.get('seoTitle') ?? '',
    seoDescription: formData.get('seoDescription') ?? '',
  });

  if (!parsed.success) {
    return { status: 'error', message: firstError(parsed.error.issues) };
  }

  const data = parsed.data;

  try {
    await withTransaction(async (tx) => {
      const now = toDbTimestamp(new Date(), tx.dialect);
      const publishedAt = data.status === 'published' ? now : null;

      if (!id) {
        const newId = crypto.randomUUID();
        await tx.query(sql`
          INSERT INTO news_posts (
            id, slug, title, excerpt, body_md, category, cover_image_url,
            status, is_featured, author_id, updated_by_user_id,
            seo_title, seo_description, published_at, created_at, updated_at
          ) VALUES (
            ${newId}, ${data.slug}, ${data.title}, ${data.excerpt}, ${data.bodyMd},
            ${data.category}, ${data.coverImageUrl || null}, ${data.status},
            ${data.isFeatured}, ${actor.id}, ${actor.id},
            ${data.seoTitle || null}, ${data.seoDescription || null},
            ${publishedAt}, ${now}, ${now}
          )
        `);

        await recordAuditEvent(
          {
            actorUserId: actor.id,
            actorEmail: actor.email,
            actorRole: actor.role,
            action: data.status === 'published' ? 'cms.news.publish' : 'cms.news.create',
            entityType: 'news_post',
            entityId: newId,
            summary: `Created news post "${data.title}" (${data.status}).`,
            beforeState: null,
            afterState: { slug: data.slug, title: data.title, status: data.status },
            ipAddress: actor.ip,
            userAgent: actor.userAgent,
          },
          tx
        );
      } else {
        const existing = await tx.query<{
          slug: string;
          title: string;
          status: string;
        }>(sql`
          SELECT slug, title, status FROM news_posts WHERE id = ${id} LIMIT 1
        `);
        const before = existing.rows[0];
        if (!before) throw new Error('News post not found.');

        await tx.query(sql`
          UPDATE news_posts
          SET slug = ${data.slug},
              title = ${data.title},
              excerpt = ${data.excerpt},
              body_md = ${data.bodyMd},
              category = ${data.category},
              cover_image_url = ${data.coverImageUrl || null},
              status = ${data.status},
              is_featured = ${data.isFeatured},
              updated_by_user_id = ${actor.id},
              seo_title = ${data.seoTitle || null},
              seo_description = ${data.seoDescription || null},
              published_at = CASE
                WHEN ${data.status} = 'published' THEN COALESCE(published_at, ${now})
                ELSE published_at
              END,
              updated_at = ${now}
          WHERE id = ${id}
        `);

        const action =
          before.status !== 'published' && data.status === 'published'
            ? 'cms.news.publish'
            : data.status === 'archived'
              ? 'cms.news.archive'
              : 'cms.news.update';

        await recordAuditEvent(
          {
            actorUserId: actor.id,
            actorEmail: actor.email,
            actorRole: actor.role,
            action,
            entityType: 'news_post',
            entityId: id,
            summary: `Updated news post "${data.title}" (${before.status} → ${data.status}).`,
            beforeState: { slug: before.slug, title: before.title, status: before.status },
            afterState: { slug: data.slug, title: data.title, status: data.status },
            ipAddress: actor.ip,
            userAgent: actor.userAgent,
          },
          tx
        );
      }
    });

    revalidatePath('/news');
    revalidatePath(`/news/${data.slug}`);
    revalidatePath('/admin/news');
    revalidatePath('/sitemap.xml');
    return { status: 'success', message: `Saved news post "${data.title}".` };
  } catch (err) {
    console.error('saveNewsPostAction failed:', err);
    return {
      status: 'error',
      message: 'Could not save news post (check that the slug is unique).',
    };
  }
}

export async function deleteNewsPostAction(id: string): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin', 'editor']);
  if (!id) return { status: 'error', message: 'Missing news post ID.' };

  try {
    let deletedSlug = '';
    await withTransaction(async (tx) => {
      const existing = await tx.query<{ slug: string; title: string }>(sql`
        SELECT slug, title FROM news_posts WHERE id = ${id} LIMIT 1
      `);
      const before = existing.rows[0];
      if (!before) throw new Error('News post not found.');
      deletedSlug = before.slug;

      await tx.query(sql`DELETE FROM news_posts WHERE id = ${id}`);

      await recordAuditEvent(
        {
          actorUserId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: 'cms.news.delete',
          entityType: 'news_post',
          entityId: id,
          summary: `Deleted news post "${before.title}".`,
          beforeState: { slug: before.slug, title: before.title },
          afterState: null,
          ipAddress: actor.ip,
          userAgent: actor.userAgent,
        },
        tx
      );
    });

    revalidatePath('/news');
    if (deletedSlug) revalidatePath(`/news/${deletedSlug}`);
    revalidatePath('/admin/news');
    revalidatePath('/sitemap.xml');
    return { status: 'success', message: 'News post deleted.' };
  } catch (err) {
    console.error('deleteNewsPostAction failed:', err);
    return { status: 'error', message: 'Could not delete news post.' };
  }
}

/* ==================== CHANGELOGS ==================== */

export async function saveChangelogAction(
  _prev: CmsActionResult,
  formData: FormData
): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin', 'editor', 'ops']);
  const id = String(formData.get('id') ?? '').trim();

  if (actor.role === 'ops' && id) {
    return {
      status: 'error',
      message: 'Ops role can create draft changelogs only.',
    };
  }

  const parsed = changelogSchema.safeParse({
    version: formData.get('version'),
    slug: formData.get('slug'),
    title: formData.get('title'),
    summary: formData.get('summary'),
    bodyMd: formData.get('bodyMd'),
    releaseType: formData.get('releaseType'),
    status: actor.role === 'ops' ? 'draft' : formData.get('status'),
    releasedAt: formData.get('releasedAt') ?? '',
  });

  if (!parsed.success) {
    return { status: 'error', message: firstError(parsed.error.issues) };
  }

  const data = parsed.data;
  const parsedReleaseDate = data.releasedAt ? new Date(data.releasedAt) : new Date();
  const safeReleaseDate = Number.isNaN(parsedReleaseDate.getTime())
    ? new Date()
    : parsedReleaseDate;

  try {
    await withTransaction(async (tx) => {
      const now = toDbTimestamp(new Date(), tx.dialect);
      const releasedTs = toDbTimestamp(safeReleaseDate, tx.dialect);
      const publishedAt = data.status === 'published' ? now : null;

      if (!id) {
        const newId = crypto.randomUUID();
        await tx.query(sql`
          INSERT INTO changelogs (
            id, version, slug, title, summary, body_md, release_type, status,
            author_id, updated_by_user_id, released_at, published_at, created_at, updated_at
          ) VALUES (
            ${newId}, ${data.version}, ${data.slug}, ${data.title}, ${data.summary},
            ${data.bodyMd}, ${data.releaseType}, ${data.status},
            ${actor.id}, ${actor.id}, ${releasedTs}, ${publishedAt}, ${now}, ${now}
          )
        `);

        await recordAuditEvent(
          {
            actorUserId: actor.id,
            actorEmail: actor.email,
            actorRole: actor.role,
            action: data.status === 'published' ? 'cms.changelog.publish' : 'cms.changelog.create',
            entityType: 'changelog',
            entityId: newId,
            summary: `Created changelog ${data.version}: "${data.title}" (${data.status}).`,
            beforeState: null,
            afterState: { version: data.version, title: data.title, status: data.status },
            ipAddress: actor.ip,
            userAgent: actor.userAgent,
          },
          tx
        );
      } else {
        const existing = await tx.query<{
          version: string;
          title: string;
          status: string;
        }>(sql`
          SELECT version, title, status FROM changelogs WHERE id = ${id} LIMIT 1
        `);
        const before = existing.rows[0];
        if (!before) throw new Error('Changelog not found.');

        await tx.query(sql`
          UPDATE changelogs
          SET version = ${data.version},
              slug = ${data.slug},
              title = ${data.title},
              summary = ${data.summary},
              body_md = ${data.bodyMd},
              release_type = ${data.releaseType},
              status = ${data.status},
              updated_by_user_id = ${actor.id},
              released_at = ${releasedTs},
              published_at = CASE
                WHEN ${data.status} = 'published' THEN COALESCE(published_at, ${now})
                ELSE published_at
              END,
              updated_at = ${now}
          WHERE id = ${id}
        `);

        const action =
          before.status !== 'published' && data.status === 'published'
            ? 'cms.changelog.publish'
            : data.status === 'archived'
              ? 'cms.changelog.archive'
              : 'cms.changelog.update';

        await recordAuditEvent(
          {
            actorUserId: actor.id,
            actorEmail: actor.email,
            actorRole: actor.role,
            action,
            entityType: 'changelog',
            entityId: id,
            summary: `Updated changelog ${data.version} (${before.status} → ${data.status}).`,
            beforeState: { version: before.version, title: before.title, status: before.status },
            afterState: { version: data.version, title: data.title, status: data.status },
            ipAddress: actor.ip,
            userAgent: actor.userAgent,
          },
          tx
        );
      }
    });

    revalidatePath('/changelog');
    revalidatePath('/admin/changelogs');
    return { status: 'success', message: `Saved changelog ${data.version}.` };
  } catch (err) {
    console.error('saveChangelogAction failed:', err);
    return {
      status: 'error',
      message: 'Could not save changelog (check that version and slug are unique).',
    };
  }
}

export async function deleteChangelogAction(id: string): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin', 'editor']);
  if (!id) return { status: 'error', message: 'Missing changelog ID.' };

  try {
    await withTransaction(async (tx) => {
      const existing = await tx.query<{ version: string; title: string }>(sql`
        SELECT version, title FROM changelogs WHERE id = ${id} LIMIT 1
      `);
      const before = existing.rows[0];
      if (!before) throw new Error('Changelog not found.');

      await tx.query(sql`DELETE FROM changelogs WHERE id = ${id}`);

      await recordAuditEvent(
        {
          actorUserId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: 'cms.changelog.delete',
          entityType: 'changelog',
          entityId: id,
          summary: `Deleted changelog ${before.version} ("${before.title}").`,
          beforeState: { version: before.version, title: before.title },
          afterState: null,
          ipAddress: actor.ip,
          userAgent: actor.userAgent,
        },
        tx
      );
    });

    revalidatePath('/changelog');
    revalidatePath('/admin/changelogs');
    return { status: 'success', message: 'Changelog deleted.' };
  } catch (err) {
    console.error('deleteChangelogAction failed:', err);
    return { status: 'error', message: 'Could not delete changelog.' };
  }
}

/* ==================== TEAM ACCOUNTS (super_admin ONLY) ==================== */

export async function createTeamAccountAction(
  _prev: CmsActionResult,
  formData: FormData
): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin']);

  const parsed = createAccountSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    role: formData.get('role'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { status: 'error', message: firstError(parsed.error.issues) };
  }

  const data = parsed.data;

  try {
    const passwordHash = await hashPassword(data.password);

    await withTransaction(async (tx) => {
      const existing = await tx.query<{ id: string }>(sql`
        SELECT id FROM users WHERE LOWER(email) = LOWER(${data.email}) LIMIT 1
      `);
      if (existing.rows.length > 0) {
        throw new Error('DUPLICATE_EMAIL');
      }

      const userId = crypto.randomUUID();
      const accountId = crypto.randomUUID();
      const now = toDbTimestamp(new Date(), tx.dialect);

      await tx.query(sql`
        INSERT INTO users (id, email, name, role, is_active, email_verified, created_at, updated_at)
        VALUES (${userId}, ${data.email}, ${data.name}, ${data.role}, ${true}, ${true}, ${now}, ${now})
      `);

      await tx.query(sql`
        INSERT INTO accounts (id, user_id, account_id, provider_id, password, created_at, updated_at)
        VALUES (${accountId}, ${userId}, ${userId}, ${'credential'}, ${passwordHash}, ${now}, ${now})
      `);

      await recordAuditEvent(
        {
          actorUserId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: 'cms.account.create',
          entityType: 'user',
          entityId: userId,
          summary: `Created ${data.role} account for ${data.email}.`,
          beforeState: null,
          afterState: { email: data.email, name: data.name, role: data.role, isActive: true },
          ipAddress: actor.ip,
          userAgent: actor.userAgent,
        },
        tx
      );
    });

    revalidatePath('/admin/accounts');
    return { status: 'success', message: `Provisioned account for ${data.email}.` };
  } catch (err) {
    if (err instanceof Error && err.message === 'DUPLICATE_EMAIL') {
      return { status: 'error', message: 'An account with that email already exists.' };
    }
    console.error('createTeamAccountAction failed:', err);
    return { status: 'error', message: 'Could not create team account.' };
  }
}

export async function updateTeamAccountAction(
  id: string,
  role: string,
  isActive: boolean
): Promise<CmsActionResult> {
  const actor = await requireRole(['super_admin']);

  const parsed = updateAccountSchema.safeParse({ id, role, isActive });
  if (!parsed.success) {
    return { status: 'error', message: firstError(parsed.error.issues) };
  }

  if (parsed.data.id === actor.id && (!parsed.data.isActive || parsed.data.role !== 'super_admin')) {
    return {
      status: 'error',
      message: 'You cannot deactivate or demote your own super_admin account.',
    };
  }

  try {
    await withTransaction(async (tx) => {
      const existing = await tx.query<{
        email: string;
        role: string;
        is_active: unknown;
      }>(sql`
        SELECT email, role, is_active FROM users WHERE id = ${parsed.data.id} LIMIT 1
      `);
      const before = existing.rows[0];
      if (!before) throw new Error('Account not found.');

      const now = toDbTimestamp(new Date(), tx.dialect);

      await tx.query(sql`
        UPDATE users
        SET role = ${parsed.data.role},
            is_active = ${parsed.data.isActive},
            updated_at = ${now}
        WHERE id = ${parsed.data.id}
      `);

      // Immediately revoke active sessions when deactivating an account
      if (!parsed.data.isActive) {
        await tx.query(sql`DELETE FROM sessions WHERE user_id = ${parsed.data.id}`);
      }

      const action = !parsed.data.isActive
        ? 'cms.account.deactivate'
        : before.role !== parsed.data.role
          ? 'cms.account.role_change'
          : 'cms.account.update';

      await recordAuditEvent(
        {
          actorUserId: actor.id,
          actorEmail: actor.email,
          actorRole: actor.role,
          action,
          entityType: 'user',
          entityId: parsed.data.id,
          summary: `Updated ${before.email} (role: ${before.role} → ${parsed.data.role}, active: ${parsed.data.isActive}).`,
          beforeState: {
            email: before.email,
            role: before.role,
            isActive: toBool(before.is_active),
          },
          afterState: {
            email: before.email,
            role: parsed.data.role,
            isActive: parsed.data.isActive,
          },
          ipAddress: actor.ip,
          userAgent: actor.userAgent,
        },
        tx
      );
    });

    revalidatePath('/admin/accounts');
    return { status: 'success', message: 'Account permissions updated.' };
  } catch (err) {
    console.error('updateTeamAccountAction failed:', err);
    return { status: 'error', message: 'Could not update account.' };
  }
}