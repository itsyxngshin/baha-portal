import Link from 'next/link';
import { isLiveDbEnabled } from '@/lib/data-mode';
import { requireRole } from '@/lib/auth-guard';
import { dbQuery, sql, toIsoString } from '@/lib/db';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Audit Log | BAHA Admin',
  description: 'Append-only sign-in and CMS activity audit log.',
  path: '/admin/audit-log',
  noindex: true,
});

export const dynamic = 'force-dynamic';

interface AuditRow {
  id: string;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  created_at: unknown;
}

const ENTITY_TYPES = [
  'auth',
  'user',
  'team_member',
  'news_post',
  'changelog',
  'inquiry',
  'system',
] as const;

function formatManilaTime(raw: unknown): string {
  const iso = toIsoString(raw);
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(iso));
}

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<{ entity?: string; q?: string }>;
}) {
  if (!isLiveDbEnabled('auth')) {
    return (
      <main id="main-content" className="min-h-screen bg-light-surface p-gutter-lg flex items-center justify-center">
        <div className="max-w-lg bg-light-surface-container-low border border-warning/40 rounded-md p-gutter-xl flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm text-warning">DATA_MODE_AUTH=mock</span>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Audit Log Waiting on Live Auth
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Finish running Neon migrations and set <code className="font-mono">DATA_MODE_AUTH=db</code> to inspect live sign-in and CMS audit events.
          </p>
          <Link href="/admin/inquiries" className="font-label text-label-sm text-light-primary underline">
            ← Back to Admin Inquiries
          </Link>
        </div>
      </main>
    );
  }

  await requireRole(['super_admin']);

  const params = await searchParams;
  const entityFilter = (params.entity ?? '').trim();
  const safeEntity = (ENTITY_TYPES as readonly string[]).includes(entityFilter)
    ? entityFilter
    : '';
  const query = (params.q ?? '').trim().slice(0, 120);
  const likeTerm = `%${query}%`;

  const { rows } = await dbQuery<AuditRow>(
    safeEntity && query
      ? sql`
          SELECT id, actor_email, actor_role, action, entity_type, entity_id, summary, created_at
          FROM audit_logs
          WHERE entity_type = ${safeEntity}
            AND (LOWER(COALESCE(actor_email, '')) LIKE LOWER(${likeTerm})
              OR LOWER(action) LIKE LOWER(${likeTerm})
              OR LOWER(summary) LIKE LOWER(${likeTerm}))
          ORDER BY created_at DESC
          LIMIT 150
        `
      : safeEntity
        ? sql`
            SELECT id, actor_email, actor_role, action, entity_type, entity_id, summary, created_at
            FROM audit_logs
            WHERE entity_type = ${safeEntity}
            ORDER BY created_at DESC
            LIMIT 150
          `
        : query
          ? sql`
              SELECT id, actor_email, actor_role, action, entity_type, entity_id, summary, created_at
              FROM audit_logs
              WHERE LOWER(COALESCE(actor_email, '')) LIKE LOWER(${likeTerm})
                OR LOWER(action) LIKE LOWER(${likeTerm})
                OR LOWER(summary) LIKE LOWER(${likeTerm})
              ORDER BY created_at DESC
              LIMIT 150
            `
          : sql`
              SELECT id, actor_email, actor_role, action, entity_type, entity_id, summary, created_at
              FROM audit_logs
              ORDER BY created_at DESC
              LIMIT 150
            `
  );

  return (
    <main id="main-content" className="min-h-screen bg-light-surface py-gutter-lg lg:py-gutter-xl">
      <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
          <div>
            <span className="font-mono text-mono-sm text-light-primary">
              Append-Only Security Record · Latest 150 Events
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Website & CMS Audit Log
            </h1>
          </div>
          <Link
            href="/admin/inquiries"
            className="font-label text-label-sm text-light-primary hover:text-deep-water underline"
          >
            ← Back to Admin Pipeline
          </Link>
        </div>

        <form method="GET" className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-sm">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Filter by actor email, action (e.g. auth.sign_in), or summary…"
            className="md:col-span-6 rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-light-on-surface"
          />
          <select
            name="entity"
            defaultValue={safeEntity}
            className="md:col-span-4 rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm text-light-on-surface"
          >
            <option value="">All Entity Types</option>
            {ENTITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="md:col-span-2 px-4 py-2 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-deep-water transition-colors"
          >
            Apply
          </button>
        </form>

        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Timestamp (PST)
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Actor
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Action
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Entity
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                  Summary
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-light-on-surface-variant">
                    No matching audit events found.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap tabular-nums">
                      {formatManilaTime(row.created_at)}
                    </td>
                    <td className="px-gutter-md py-3">
                      <div className="text-light-on-surface">{row.actor_email ?? 'system'}</div>
                      <div className="font-mono text-mono-sm text-light-on-surface-variant">
                        {row.actor_role ?? '—'}
                      </div>
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                      {row.action}
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                      {row.entity_type}
                    </td>
                    <td className="px-gutter-md py-3 text-light-on-surface">
                      {row.summary}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}