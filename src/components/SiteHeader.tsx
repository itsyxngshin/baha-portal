'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  ChevronRight,
  Compass,
  GitBranch,
  Layers,
  Lock,
  Newspaper,
  PackageCheck,
  Users,
} from 'lucide-react';
import { BRAND } from '@/lib/data';
import { BahaLogo } from './BahaLogo';

const NAV_ITEMS = [
  {
    href: '/',
    label: 'Overview',
    caption: 'Live passability concept & impact',
    icon: Compass,
  },
  {
    href: '/project-details',
    label: 'Project Details',
    caption: 'Banta ng Agos scale & telemetry',
    icon: Layers,
  },
  {
    href: '/team',
    label: 'Team',
    caption: 'Founders & institutional partners',
    icon: Users,
  },
  {
    href: '/news',
    label: 'News',
    caption: 'Pilot updates & field advisories',
    icon: Newspaper,
  },
  {
    href: '/changelog',
    label: 'Changelog',
    caption: 'Platform & hardware releases',
    icon: GitBranch,
  },
  {
    href: '/presale',
    label: 'Pre-Sell & Packages',
    caption: 'LGU & enterprise pilot tiers',
    icon: PackageCheck,
  },
] as const;

const DRAWER_BUBBLES = [
  { left: '12%', size: 6, delay: '0s', duration: '4.8s' },
  { left: '28%', size: 9, delay: '1.1s', duration: '6.2s' },
  { left: '47%', size: 5, delay: '2.3s', duration: '5.1s' },
  { left: '66%', size: 8, delay: '0.6s', duration: '5.8s' },
  { left: '84%', size: 6, delay: '1.9s', duration: '4.5s' },
];

export function SiteHeader() {
  const pathname = usePathname();
  // Ties drawer open state to the active route so route changes close it automatically
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const mobileOpen = openPath === pathname;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPath(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  function isActivePath(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-control focus:bg-deep-water focus:text-light-on-primary focus:font-label focus:text-label-sm focus:shadow-lg"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-light-surface-container-low/90 backdrop-blur-lg shadow-[0_10px_30px_-14px_rgba(11,36,71,0.22)]'
            : 'bg-light-surface-container-low/95 backdrop-blur-md'
        }`}
      >
        {/* Top Water-Level Scroll Gauge */}
        <div
          className="h-[2.5px] w-full bg-light-outline-variant/40 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full bg-gradient-to-r from-gauge-blue via-surface-teal to-[#38D6F0] transition-[width] duration-150 ease-out"
            style={{ width: `${Math.max(scrollProgress, 2)}%` }}
          />
        </div>

        {/* Main Header Row */}
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin h-[72px] flex items-center justify-between gap-3">
          {/* Brand Lockup */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group"
          >
            <span className="relative inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-light-surface to-light-secondary-container/70 p-1.5 ring-1 ring-surface-teal/35 shadow-[0_4px_14px_-4px_rgba(1,183,212,0.35)] transition-all duration-300 group-hover:scale-105 group-hover:ring-surface-teal [&_svg]:size-9 [&_img]:size-9 [&_img]:object-contain">
              <BahaLogo size="mobile" />
            </span>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-headline text-title-lg text-light-on-surface leading-none tracking-tight group-hover:text-light-primary transition-colors">
                  {BRAND.shortName}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-light-secondary-container/80 border border-surface-teal/30 px-2 py-0.5 font-mono text-[10px] text-light-on-secondary-container leading-none">
                  <span
                    className="size-1.5 rounded-full bg-surface-teal animate-pulse"
                    aria-hidden="true"
                  />
                  <span>Naga Pilot</span>
                </span>
              </div>
              <span className="font-body text-[11px] text-light-on-surface-variant leading-tight mt-0.5 hidden sm:block lg:hidden xl:block">
                {BRAND.fullName}
              </span>
            </div>
          </Link>

          {/* Desktop Frosted Pill Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full bg-light-surface/90 border border-light-outline-variant/80 p-1 shadow-[inset_0_1px_2px_rgba(11,36,71,0.04)]"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-2.5 xl:px-3.5 py-2 rounded-full font-label text-[13px] xl:text-label-sm whitespace-nowrap transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-r from-gauge-blue to-[#1465B8] text-light-on-primary shadow-[0_6px_16px_-6px_rgba(27,79,160,0.65)]'
                      : 'text-light-on-surface-variant hover:text-light-primary hover:bg-light-secondary-container/50'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="pointer-events-none absolute inset-x-4 -bottom-px h-[2px] rounded-full bg-surface-teal"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Shimmering CTA + Mobile Morphing Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/presale#inquiry-form"
              className="group relative overflow-hidden inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-control bg-gradient-to-r from-gauge-blue via-[#155CA6] to-[#0E79B2] text-light-on-primary font-label text-label-sm shadow-[0_8px_20px_-8px_rgba(27,79,160,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-6px_rgba(1,183,212,0.55)]"
            >
              <span
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent baha-shimmer-sweep"
                aria-hidden="true"
              />
              <span className="relative z-10 hidden sm:inline">
                Request LGU Pilot
              </span>
              <span className="relative z-10 sm:hidden">Request Pilot</span>
              <ArrowRight
                className="relative z-10 size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            {/* Mobile Animated Hamburger Button */}
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="baha-mobile-drawer"
              onClick={() =>
                setOpenPath((cur) => (cur === pathname ? null : pathname))
              }
              className={`lg:hidden relative inline-flex items-center justify-center size-11 rounded-control border transition-all duration-300 ${
                mobileOpen
                  ? 'bg-deep-water border-surface-teal text-light-on-primary shadow-[0_0_0_3px_rgba(1,183,212,0.22)]'
                  : 'bg-light-surface border-light-outline-variant text-light-on-surface hover:border-surface-teal hover:bg-light-secondary-container/40'
              }`}
            >
              <span className="flex flex-col items-center justify-center w-5 h-5">
                <span
                  className={`block h-[2px] w-5 rounded-full transition-all duration-300 ease-out ${
                    mobileOpen
                      ? 'translate-y-[6px] rotate-45 bg-surface-teal'
                      : 'bg-current'
                  }`}
                />
                <span
                  className={`block h-[2px] rounded-full my-[4px] transition-all duration-200 ${
                    mobileOpen
                      ? 'w-0 opacity-0 bg-surface-teal'
                      : 'w-3.5 self-end bg-surface-teal'
                  }`}
                />
                <span
                  className={`block h-[2px] w-5 rounded-full transition-all duration-300 ease-out ${
                    mobileOpen
                      ? '-translate-y-[6px] -rotate-45 bg-surface-teal'
                      : 'bg-current'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Animated Flowing Sea-Wave Edge along bottom of Header */}
        <div
          className="relative h-2.5 w-full overflow-hidden border-b border-surface-teal/20 bg-gradient-to-b from-transparent to-light-secondary-container/35"
          aria-hidden="true"
        >
          <svg
            className="absolute bottom-0 left-0 w-[200%] h-2.5 baha-wave-slow"
            viewBox="0 0 1200 12"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 6C100 1 200 11 300 6C400 1 500 11 600 6C700 1 800 11 900 6C1000 1 1100 11 1200 6V12H0V6Z"
              fill="#01B7D4"
              fillOpacity="0.32"
            />
          </svg>
          <svg
            className="absolute bottom-0 left-0 w-[200%] h-2 baha-wave-fast"
            viewBox="0 0 1200 10"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 5C150 10 300 0 450 5C600 10 750 0 900 5C1050 10 1125 2 1200 5V10H0V5Z"
              fill="#1B4FA0"
              fillOpacity="0.22"
            />
          </svg>
        </div>
      </header>

      {/* Mobile Slide-Over Sea-Themed Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop Scrim */}
        <div
          onClick={() => setOpenPath(null)}
          className="absolute inset-0 bg-deep-water/60 backdrop-blur-sm"
        />

        {/* Slide-Over Panel */}
        <aside
          id="baha-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className={`absolute top-0 right-0 h-full w-[min(90vw,360px)] bg-deep-water text-light-on-primary shadow-2xl border-l border-surface-teal/30 flex flex-col justify-between overflow-hidden transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Ambient radial ocean glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-surface-teal/15 blur-3xl"
            aria-hidden="true"
          />

          {/* Top Bar inside Drawer */}
          <div className="relative z-10 flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/10">
            <Link
              href="/"
              onClick={() => setOpenPath(null)}
              className="flex items-center gap-3"
            >
              <span className="inline-flex items-center justify-center rounded-xl bg-light-surface-container-low p-1.5 ring-1 ring-surface-teal/50 [&_svg]:size-9 [&_img]:size-9">
                <BahaLogo size="mobile" />
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-light-on-primary leading-none">
                  {BRAND.shortName}
                </span>
                <span className="font-mono text-[11px] text-surface-teal mt-0.5">
                  Naga City FloodTech
                </span>
              </div>
            </Link>

            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setOpenPath(null)}
              className="inline-flex items-center justify-center size-10 rounded-control bg-white/[0.07] border border-white/15 text-light-on-primary hover:border-surface-teal hover:text-surface-teal transition-colors"
            >
              <span className="sr-only">Close</span>
              <span className="relative block w-4 h-4">
                <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rotate-45 rounded-full bg-current" />
                <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 -rotate-45 rounded-full bg-current" />
              </span>
            </button>
          </div>

          {/* Staggered Navigation Links */}
          <nav
            aria-label="Mobile menu links"
            className="relative z-10 flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1.5"
          >
            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const active = isActivePath(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenPath(null)}
                  aria-current={active ? 'page' : undefined}
                  style={
                    mobileOpen
                      ? { animationDelay: `${60 + idx * 45}ms` }
                      : undefined
                  }
                  className={`group flex items-center justify-between gap-3 rounded-lg px-3.5 py-3 border transition-all ${
                    mobileOpen ? 'baha-nav-item-enter' : ''
                  } ${
                    active
                      ? 'bg-gradient-to-r from-gauge-blue/90 to-surface-teal/25 border-surface-teal/60 text-light-on-primary shadow-[0_8px_20px_-10px_rgba(1,183,212,0.6)]'
                      : 'bg-white/[0.03] border-white/[0.07] text-light-primary-container hover:bg-white/[0.08] hover:border-surface-teal/35 hover:text-light-on-primary'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex items-center justify-center size-9 rounded-md shrink-0 ${
                        active
                          ? 'bg-surface-teal/20 text-surface-teal'
                          : 'bg-white/[0.06] text-surface-teal/85 group-hover:bg-surface-teal/15'
                      }`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm leading-tight truncate">
                        {item.label}
                      </span>
                      <span className="font-body text-[11px] text-light-primary-container/75 truncate mt-0.5">
                        {item.caption}
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                      active ? 'text-surface-teal' : 'text-light-primary-container/50'
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Bottom Sea-Wave Dock: CTA + Team Portal */}
          <div className="relative z-10 px-5 pt-4 pb-7 border-t border-white/10 bg-[#061830]/90 overflow-hidden">
            {/* Rising water micro-bubbles */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              aria-hidden="true"
            >
              {DRAWER_BUBBLES.map((b, i) => (
                <span
                  key={i}
                  className="absolute bottom-0 rounded-full bg-surface-teal/35 border border-surface-teal/40 baha-bubble"
                  style={{
                    left: b.left,
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                    animationDelay: b.delay,
                    animationDuration: b.duration,
                  }}
                />
              ))}
            </div>

            {/* Dual animated sea waves at bottom of drawer */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden opacity-35"
              aria-hidden="true"
            >
              <svg
                className="absolute bottom-0 left-0 w-[200%] h-12 baha-wave-slow"
                viewBox="0 0 800 48"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M0 24C100 6 200 42 300 24C400 6 500 42 600 24C700 6 750 32 800 24V48H0V24Z"
                  fill="#01B7D4"
                  fillOpacity="0.55"
                />
              </svg>
              <svg
                className="absolute bottom-0 left-0 w-[200%] h-9 baha-wave-fast"
                viewBox="0 0 800 36"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M0 18C120 34 240 2 360 18C480 34 600 2 720 18C760 23 785 15 800 18V36H0V18Z"
                  fill="#1B4FA0"
                  fillOpacity="0.8"
                />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col gap-2.5">
              <Link
                href="/presale#inquiry-form"
                onClick={() => setOpenPath(null)}
                className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-control bg-gradient-to-r from-surface-teal to-[#1B75D0] text-deep-water font-label text-label-lg font-semibold shadow-[0_8px_22px_-6px_rgba(1,183,212,0.55)]"
              >
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent baha-shimmer-sweep"
                  aria-hidden="true"
                />
                <span className="relative z-10">Request LGU Pilot</span>
                <ArrowRight className="relative z-10 size-4" aria-hidden="true" />
              </Link>

              <Link
                href="/login"
                onClick={() => setOpenPath(null)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-control bg-white/[0.06] border border-white/15 text-light-primary-container font-label text-label-sm hover:border-surface-teal/50 hover:text-light-on-primary transition-colors"
              >
                <Lock className="size-3.5 text-surface-teal" aria-hidden="true" />
                <span>Team Portal & CMS</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}