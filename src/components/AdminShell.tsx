'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  ChevronDown,
  GitBranch,
  Inbox,
  LayoutGrid,
  LogOut,
  Newspaper,
  ShieldCheck,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import type { UserRole } from '@/lib/auth-guard';
import { BahaLogo } from './BahaLogo';

interface AdminNavLink {
  href: string;
  label: string;
  caption: string;
  icon: LucideIcon;
  roles: readonly UserRole[];
}

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  editor: 'Editor',
  ops: 'Operations',
  viewer: 'Viewer',
};

const ADMIN_LINKS: readonly AdminNavLink[] = [
  {
    href: '/admin/inquiries',
    label: 'Inquiries',
    caption: 'LGU & pilot leads',
    icon: Inbox,
    roles: ['super_admin', 'ops', 'viewer'],
  },
  {
    href: '/admin/team',
    label: 'Team CMS',
    caption: 'Profiles & photos',
    icon: Users,
    roles: ['super_admin', 'editor', 'ops', 'viewer'],
  },
  {
    href: '/admin/news',
    label: 'News CMS',
    caption: 'Updates & advisories',
    icon: Newspaper,
    roles: ['super_admin', 'editor', 'ops', 'viewer'],
  },
  {
    href: '/admin/changelogs',
    label: 'Changelogs',
    caption: 'Release versions',
    icon: GitBranch,
    roles: ['super_admin', 'editor', 'ops', 'viewer'],
  },
  {
    href: '/admin/accounts',
    label: 'Accounts',
    caption: 'Team roles & access',
    icon: UserCog,
    roles: ['super_admin'],
  },
  {
    href: '/admin/audit-log',
    label: 'Audit Log',
    caption: 'Immutable activity',
    icon: ShieldCheck,
    roles: ['super_admin'],
  },

  {
    href: '/admin/cameras',
    label: 'CCTV Monitoring',
    caption: 'Flood monitoring',
    icon: ShieldCheck,
    roles: ['super_admin'],
  },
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
  // Tying open state to pathname closes the tiled menu automatically on navigation
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const menuOpen = openPath === pathname;

  const visibleLinks = ADMIN_LINKS.filter((item) =>
    item.roles.includes(actor.role)
  );

  const activeLink =
    visibleLinks.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? visibleLinks[0];

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push('/login');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col">
      <header className="sticky top-0 z-40 bg-light-surface-container-low/95 backdrop-blur-md shadow-[0_8px_24px_-16px_rgba(11,36,71,0.2)]">
        {/* Top Accent Hairline */}
        <div
          className="h-[2.5px] w-full bg-gradient-to-r from-gauge-blue via-surface-teal to-[#38D6F0]"
          aria-hidden="true"
        />

        {/* Single-Row Header Bar */}
        <div className="max-w-page mx-auto px-4 sm:px-gutter-md lg:px-page-margin h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Lockup */}
          <Link
            href={visibleLinks[0]?.href ?? '/admin/inquiries'}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <span className="inline-flex items-center justify-center rounded-lg bg-gradient-to-br from-light-surface to-light-secondary-container/70 p-1 ring-1 ring-surface-teal/35 [&_svg]:size-8 [&_img]:size-8 [&_img]:object-contain">
              <BahaLogo size="mobile" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-headline font-extrabold text-base sm:text-title-md text-light-on-surface tracking-tight group-hover:text-light-primary transition-colors">
                BAHA CMS
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-light-primary mt-1">
                {ROLE_LABELS[actor.role]}
              </span>
            </div>
          </Link>

          {/* Center (Desktop lg+): Open Architectural Tabs */}
          <nav
            aria-label="Admin navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {visibleLinks.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative px-2.5 xl:px-3 py-2 font-label text-[13px] xl:text-label-sm whitespace-nowrap transition-colors ${
                    active
                      ? 'text-light-primary font-semibold'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`pointer-events-none absolute inset-x-2.5 -bottom-0.5 h-[2.5px] bg-gradient-to-r from-gauge-blue to-surface-teal transition-all duration-200 ${
                      active
                        ? 'opacity-100 scale-x-100'
                        : 'opacity-0 scale-x-0 group-hover:opacity-60 group-hover:scale-x-100'
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop: Public Site Link + Identity + Sign Out */}
            <Link
              href="/"
              className="hidden xl:inline-flex items-center gap-1 px-2.5 py-2 rounded-control border border-light-outline-variant bg-light-surface text-light-on-surface-variant font-label text-xs hover:border-surface-teal hover:text-light-primary transition-colors whitespace-nowrap"
            >
              <span>Public Site</span>
              <ArrowUpRight className="size-3.5 text-surface-teal" aria-hidden="true" />
            </Link>

            <div className="hidden lg:flex items-center gap-2.5 pl-2 border-l border-light-outline-variant">
              <div className="hidden xl:flex flex-col text-right leading-none">
                <span className="font-label text-xs font-semibold text-light-on-surface max-w-[140px] truncate">
                  {actor.name}
                </span>
                <span className="font-mono text-[10px] text-light-on-surface-variant max-w-[160px] truncate mt-0.5">
                  {actor.email}
                </span>
              </div>

              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-control bg-light-surface text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:border-light-error/50 hover:text-light-error transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>{signingOut ? 'Signing Out…' : 'Sign Out'}</span>
              </button>
            </div>

            {/* Mobile / Tablet (< lg): Tiled Menu Toggle Button */}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="baha-admin-tiled-menu"
              onClick={() =>
                setOpenPath((cur) => (cur === pathname ? null : pathname))
              }
              className={`lg:hidden inline-flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-control border font-label text-xs sm:text-label-sm transition-all cursor-pointer touch-manipulation ${
                menuOpen
                  ? 'bg-deep-water border-surface-teal text-light-on-primary shadow-[0_0_0_3px_rgba(1,183,212,0.2)]'
                  : 'bg-light-surface border-light-outline-variant border-l-2 border-l-surface-teal text-light-on-surface hover:border-surface-teal'
              }`}
            >
              {menuOpen ? (
                <X className="size-4 text-surface-teal shrink-0" aria-hidden="true" />
              ) : (
                <LayoutGrid className="size-4 text-light-primary shrink-0" aria-hidden="true" />
              )}
              <span className="max-w-[110px] truncate">
                {menuOpen ? 'Close' : activeLink?.label ?? 'Modules'}
              </span>
              {!menuOpen && (
                <ChevronDown
                  className="size-3.5 text-light-on-surface-variant shrink-0"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>

        {/* Subtle Flowing Sea-Wave Edge */}
        <div
          className="relative h-2 w-full overflow-hidden border-b border-surface-teal/20 bg-gradient-to-b from-transparent to-light-secondary-container/30"
          aria-hidden="true"
        >
          <svg
            className="absolute bottom-0 left-0 w-[200%] h-2 baha-wave-slow"
            viewBox="0 0 1200 10"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 5C100 1 200 9 300 5C400 1 500 9 600 5C700 1 800 9 900 5C1000 1 1100 9 1200 5V10H0V5Z"
              fill="#01B7D4"
              fillOpacity="0.28"
            />
          </svg>
          <svg
            className="absolute bottom-0 left-0 w-[200%] h-1.5 baha-wave-fast"
            viewBox="0 0 1200 8"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 4C150 8 300 0 450 4C600 8 750 0 900 4C1050 8 1125 2 1200 4V8H0V4Z"
              fill="#1B4FA0"
              fillOpacity="0.2"
            />
          </svg>
        </div>

        {/* Mobile / Tablet Tiled Menu Panel */}
        {menuOpen && (
          <>
            {/* Tap-outside backdrop */}
            <div
              onClick={() => setOpenPath(null)}
              className="fixed inset-x-0 top-[74px] bottom-0 z-30 bg-deep-water/50 backdrop-blur-[2px] lg:hidden"
              aria-hidden="true"
            />

            <div
              id="baha-admin-tiled-menu"
              role="region"
              aria-label="Admin module tiles"
              className="lg:hidden relative z-40 border-b border-surface-teal/40 bg-gradient-to-b from-[#081C3A] to-[#06152C] text-white shadow-2xl baha-speech-pop"
            >
              <div className="max-w-page mx-auto px-4 sm:px-gutter-md py-4 flex flex-col gap-4">
                {/* Header strip inside tiled menu */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <span className="inline-flex items-center border-l-2 border-surface-teal pl-2.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#67E8F9]">
                    Workspace Modules
                  </span>
                  <span className="font-mono text-[10.5px] text-[#BAE6FD]/75 truncate max-w-[190px]">
                    {actor.email}
                  </span>
                </div>

                {/* 2-Column (3-Column on sm) Tiled Module Grid */}
                <nav
                  aria-label="Admin tiled navigation"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                >
                  {visibleLinks.map((item) => {
                    const Icon = item.icon;
                    const active =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenPath(null)}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative overflow-hidden rounded-md border p-3 flex flex-col justify-between gap-2.5 transition-all touch-manipulation ${
                          active
                            ? 'bg-gradient-to-br from-gauge-blue/90 to-[#0E4B7A] border-surface-teal text-white shadow-[0_8px_20px_-10px_rgba(1,183,212,0.65)]'
                            : 'bg-white/[0.04] border-white/10 text-[#E0F2FE] hover:bg-white/[0.09] hover:border-surface-teal/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center justify-center size-8 rounded-control ${
                              active
                                ? 'bg-surface-teal/20 text-[#67E8F9]'
                                : 'bg-white/[0.07] text-surface-teal'
                            }`}
                          >
                            <Icon className="size-4" aria-hidden="true" />
                          </span>

                          {active && (
                            <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#67E8F9] border-b border-surface-teal/70">
                              Active
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-headline font-bold text-[13px] leading-tight text-white truncate">
                            {item.label}
                          </span>
                          <span className="font-body text-[11px] leading-snug text-[#BAE6FD]/75 truncate">
                            {item.caption}
                          </span>
                        </div>

                        {/* Bottom active gauge rule */}
                        <span
                          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-surface-teal to-[#38BDF8] transition-opacity ${
                            active ? 'opacity-100' : 'opacity-0'
                          }`}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </nav>

                {/* Bottom Utility Row: Public Site + Sign Out */}
                <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/"
                    onClick={() => setOpenPath(null)}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-control bg-white/[0.06] border border-white/15 text-[#E0F2FE] font-label text-xs hover:border-surface-teal/60 hover:text-white transition-colors"
                  >
                    <span>Public Site</span>
                    <ArrowUpRight className="size-3.5 text-surface-teal" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-control bg-white/[0.06] border border-white/15 text-[#FCA5A5] font-label text-xs hover:bg-[#BA1A1A]/20 hover:border-[#FCA5A5]/50 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <LogOut className="size-3.5" aria-hidden="true" />
                    <span>{signingOut ? 'Signing Out…' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </header>

      <main
        id="main-content"
        className="flex-1 max-w-page w-full mx-auto px-4 sm:px-gutter-md lg:px-page-margin py-6 sm:py-gutter-lg lg:py-gutter-xl"
      >
        {children}
      </main>
    </div>
  );
}
