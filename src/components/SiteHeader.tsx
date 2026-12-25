'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { BahaLogo } from './BahaLogo';

const NAV_ITEMS = [
  { href: '/', label: 'Overview' },
  { href: '/project-details', label: 'Project Details' },
  { href: '/team', label: 'Team' },
  { href: '/presale', label: 'Pre-Sell & Packages' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close mobile drawer on route change and Escape key
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin h-16 lg:h-20 flex items-center justify-between gap-gutter-sm lg:gap-gutter-lg">
        <Link
          href="/"
          className="flex items-center gap-2.5 lg:gap-3 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
        >
          <BahaLogo size="desktop" />
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface leading-none">
              BAHA
            </span>
            <span className="hidden sm:block font-body text-label-sm text-light-on-surface-variant">
              Banta ng Agos Flood Height Assessment
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-lg">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'font-label text-label-lg text-light-primary border-b-2 border-surface-teal py-1'
                    : 'font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface py-1 transition-colors duration-state-change ease-state-change'
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <Link
            href="/presale#inquiry-form"
            className="inline-flex items-center justify-center px-3 py-2 lg:px-gutter-lg lg:py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-sm lg:text-label-lg hover:bg-deep-water focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="lg:hidden">Request Pilot</span>
            <span className="hidden lg:inline">Request LGU Pilot</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-control bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change"
          >
            {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden px-gutter-md py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`font-label text-label-lg py-1 ${active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}