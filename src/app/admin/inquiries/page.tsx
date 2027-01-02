import Link from 'next/link';
import { requireRole } from '@/lib/auth-guard';
import { isLiveDbEnabled } from '@/lib/data-mode';
import {
  getInquiryMetrics,
  listAssignableOperators,
  listInquiries,
} from '@/lib/inquiries-dal';
import { pageMetadata } from '@/lib/seo';
import { AdminInquiriesDesk } from '@/components/AdminInquiriesDesk';
import { AdminShell } from '@/components/AdminShell';
import { LiveAdminInquiriesDesk } from '@/components/LiveAdminInquiriesDesk';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Admin Inquiries Pipeline | BAHA',
  description: 'Internal BAHA presale and institutional inquiry management desk.',
  path: '/admin/inquiries',
  noindex: true,
});

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sector?: string; status?: string }>;
}) {
  const liveInquiries = isLiveDbEnabled('inquiries');
  const liveAuth = isLiveDbEnabled('auth');

  if (!liveInquiries) {
    return <AdminInquiriesDesk />;
  }

  // Never serve live PostgreSQL client PII without Better Auth protection
  if (!liveAuth) {
    return (
      <main
        id="main-content"
        className="min-h-screen bg-light-surface flex items-center justify-center p-gutter-lg"
      >
        <div className="max-w-md bg-light-surface-container-low border border-light-error/40 rounded-md p-gutter-xl flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm text-light-error">
            SECURITY GUARD · DATA_MODE_AUTH=mock
          </span>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Enable Live Auth Before Viewing Live Inquiries
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Set <code className="font-mono">DATA_MODE_AUTH=db</code> alongside{' '}
            <code className="font-mono">DATA_MODE_INQUIRIES=db</code> so Better Auth protects client contact records under RA 10173.
          </p>
          <Link
            href="/"
            className="font-label text-label-sm text-light-primary underline"
          >
            ← Back to Public Portal
          </Link>
        </div>
      </main>
    );
  }

  const actor = await requireRole(['super_admin', 'ops', 'viewer']);
  const params = await searchParams;
  const q = (params.q ?? '').trim();
  const sector = (params.sector ?? '').trim();
  const status = (params.status ?? '').trim();

  const [inquiries, metrics, operators] = await Promise.all([
    listInquiries({ search: q, sector, status }),
    getInquiryMetrics(),
    listAssignableOperators(),
  ]);

  const canMutate = actor.role === 'super_admin' || actor.role === 'ops';

  return (
    <AdminShell actor={actor}>
      <LiveAdminInquiriesDesk
        inquiries={inquiries}
        metrics={metrics}
        operators={operators}
        initialFilters={{ q, sector, status }}
        canMutate={canMutate}
        canDelete={actor.role === 'super_admin'}
      />
    </AdminShell>
  );
}
