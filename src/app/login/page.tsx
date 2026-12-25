import { isLiveDbEnabled } from '@/lib/data-mode';
import { pageMetadata } from '@/lib/seo';
import { LiveLoginForm } from '@/components/LiveLoginForm';
import { MockLoginCard } from '@/components/MockLoginCard';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Team Portal Login',
  description: 'Internal BAHA team portal and CMS authentication.',
  path: '/login',
  noindex: true,
});

export default function LoginPage() {
  const liveAuth = isLiveDbEnabled('auth');

  return (
    <main
      id="main-content"
      className="flex-1 bg-light-surface min-h-screen flex items-center justify-center p-gutter-md"
    >
      {liveAuth ? <LiveLoginForm /> : <MockLoginCard />}
    </main>
  );
}