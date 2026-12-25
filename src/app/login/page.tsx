import { pageMetadata } from '@/lib/seo';
import { MockLoginCard } from '@/components/MockLoginCard';

export const metadata = pageMetadata({
  title: 'Team Portal Login (Demo)',
  description: 'Internal BAHA team portal login preview.',
  path: '/login',
  noindex: true,
});

export default function LoginPage() {
  return (
    <main
      id="main-content"
      className="flex-1 bg-light-surface min-h-screen flex items-center justify-center p-gutter-md"
    >
      <MockLoginCard />
    </main>
  );
}