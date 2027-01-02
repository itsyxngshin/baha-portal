import { requireRole } from '@/lib/auth-guard';
import { listLatestVisionCameras } from '@/lib/vision-dal';
import { pageMetadata } from '@/lib/seo';
import { AdminShell } from '@/components/AdminShell';
import { AdminVisionMonitor } from '@/components/AdminVisionMonitor';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'CCTV Flood Monitor | BAHA Admin',
  description: 'CDRRMO camera telemetry and visual flood height verification.',
  path: '/admin/cameras',
  noindex: true,
});

export default async function AdminCamerasPage() {
  const actor = await requireRole(['super_admin', 'editor', 'ops', 'viewer']);
  const cameras = await listLatestVisionCameras();

  return (
    <AdminShell actor={actor}>
      <AdminVisionMonitor initialCameras={cameras} />
    </AdminShell>
  );
}
