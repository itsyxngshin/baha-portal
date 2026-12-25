import Link from 'next/link';
import { isLiveDbEnabled } from '@/lib/data-mode';
import { requireRole } from '@/lib/auth-guard';
import { listAllTeamMembers } from '@/lib/cms-dal';
import { pageMetadata } from '@/lib/seo';
import { AdminShell } from '@/components/AdminShell';
import { AdminTeamManager } from '@/components/AdminTeamManager';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'Team CMS | BAHA Admin',
  description: 'Manage BAHA public team member profiles.',
  path: '/admin/team',
  noindex: true,
});

export default async function AdminTeamPage() {
  if (!isLiveDbEnabled('auth')) {
    return (
      <main id="main-content" className="min-h-screen bg-light-surface flex items-center justify-center p-gutter-lg">
        <div className="max-w-md bg-light-surface-container-low border border-warning/40 rounded-md p-gutter-xl flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm text-warning">DATA_MODE_AUTH=mock</span>
          <h1 className="font-headline text-headline-md text-light-on-surface">Enable Live Auth for Team CMS</h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Set <code className="font-mono">DATA_MODE_AUTH=db</code> and <code className="font-mono">DATA_MODE_TEAM=db</code> after running Neon migrations.
          </p>
          <Link href="/admin/inquiries" className="font-label text-label-sm text-light-primary underline">← Back to Mock Inquiries</Link>
        </div>
      </main>
    );
  }

  const actor = await requireRole(['super_admin', 'editor', 'ops', 'viewer']);
  const members = await listAllTeamMembers();
  const canEdit = actor.role === 'super_admin' || actor.role === 'editor';

  return (
    <AdminShell actor={actor}>
      <AdminTeamManager members={members} canEdit={canEdit} />
    </AdminShell>
  );
}