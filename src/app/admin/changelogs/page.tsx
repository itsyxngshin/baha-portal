import Link from 'next/link';
import { isLiveDbEnabled } from '@/lib/data-mode';
import { requireRole } from '@/lib/auth-guard';
import { listAllChangelogs } from '@/lib/cms-dal';
import { pageMetadata } from '@/lib/seo';
import { AdminShell } from '@/components/AdminShell';
import { AdminChangelogManager } from '@/components/AdminChangelogManager';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'Changelogs CMS | BAHA Admin',
  description: 'Manage BAHA release notes and changelogs.',
  path: '/admin/changelogs',
  noindex: true,
});

export default async function AdminChangelogsPage() {
  if (!isLiveDbEnabled('auth')) {
    return (
      <main id="main-content" className="min-h-screen bg-light-surface flex items-center justify-center p-gutter-lg">
        <div className="max-w-md bg-light-surface-container-low border border-warning/40 rounded-md p-gutter-xl flex flex-col gap-gutter-sm">
          <span className="font-mono text-mono-sm text-warning">DATA_MODE_AUTH=mock</span>
          <h1 className="font-headline text-headline-md text-light-on-surface">Enable Live Auth for Changelogs CMS</h1>
          <Link href="/admin/inquiries" className="font-label text-label-sm text-light-primary underline">← Back to Mock Inquiries</Link>
        </div>
      </main>
    );
  }

  const actor = await requireRole(['super_admin', 'editor', 'ops', 'viewer']);
  const entries = await listAllChangelogs();

  return (
    <AdminShell actor={actor}>
      <AdminChangelogManager entries={entries} role={actor.role} />
    </AdminShell>
  );
}