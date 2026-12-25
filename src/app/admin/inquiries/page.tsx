import { pageMetadata } from '@/lib/seo';
import { AdminInquiriesDesk } from '@/components/AdminInquiriesDesk';

export const metadata = pageMetadata({
  title: 'Admin Inquiries Pipeline (Mock)',
  description: 'Internal mock inquiry management desk for BAHA.',
  path: '/admin/inquiries',
  noindex: true,
});

export default function AdminInquiriesPage() {
  return <AdminInquiriesDesk />;
}