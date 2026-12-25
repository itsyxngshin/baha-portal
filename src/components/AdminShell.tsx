'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import type { UserRole } from '@/lib/auth-guard';
import { BahaLogo } from './BahaLogo';

interface AdminNavLink {
  href: string;
  label: string;
  roles: readonly UserRole[];
}

const ADMIN_LINKS: AdminNavLink[] = [
  { href: '/admin/inquiries', label: 'Inquiries', roles: ['super_admin', 'ops', 'viewer'] },
  { href: '/admin/team', label: 'Team CMS', roles: ['super_admin', 'editor', 'ops', 'viewer'] },
  { href: '/admin/news', label: 'News CMS', roles: ['super_admin', 'editor', 'ops', 'viewer'] },
  { href: '/admin/changelogs', label: 'Changelogs', roles: ['super_admin', 'editor', 'ops', 'viewer'] },
  { href: '/admin/accounts', label: 'Accounts', roles: ['super_admin'] },
  { href: '/admin/audit-log', label: 'Audit Log', roles: ['super_admin'] },
];

export function AdminShell({
  actor,
  children,
}: {
  actor: { name: string; email: string; role: UserRole };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const visibleLinks = ADMIN_LINKS.filter((item) =>
    item.roles.includes(actor.role)
  );

  async function handleSignOut() {
    await authClient.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col">
      <header className="sticky top-0 z-30 bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin min-h-16 py-2 flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <BahaLogo size="mobile" />
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-light-on-surface leading-none">
                  BAHA CMS
                </span>
                <span className="font-mono text-mono-sm text-light-primary">
                  {actor.role}
                </span>
              </div>
            </Link>

            <nav aria-label="Admin navigation" className="flex flex-wrap items-center gap-1">
              {visibleLinks.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3 py-1.5 rounded-control font-label text-label-sm transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="hidden md:inline font-body text-body-sm text-light-on-surface-variant">
              {actor.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container transition-colors"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 max-w-page w-full mx-auto px-gutter-md lg:px-page-margin py-gutter-lg lg:py-gutter-xl"
      >
        {children}
      </main>
    </div>
  );
}