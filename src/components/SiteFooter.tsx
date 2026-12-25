import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/lib/data';
import { BahaLogo } from './BahaLogo';
import { SiteVisitCounter } from './SiteVisitCounter';

const PLATFORM_LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/project-details', label: 'Project Details' },
  { href: '/team', label: 'Team' },
  { href: '/presale', label: 'Pre-Sell & Packages' },
];

const RESOURCES_LINKS = [
  { href: '/news', label: 'News & Updates' },
  { href: '/changelog', label: 'Changelog' },
  { href: '/privacy', label: 'Privacy Notice (RA 10173)' },
  { href: '/login', label: 'Team Portal' },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-deep-water text-light-on-primary">
      {/* Subtle BAHA wave divider matching brand accent geometry */}
      <svg
        className="w-full h-2.5 block"
        viewBox="0 0 1440 10"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <rect width="1440" height="10" fill="#1B4FA0" />
        <path
          d="M0 6C240 0 480 10 720 5C960 0 1200 9 1440 3V10H0V6Z"
          fill="#01B7D4"
        />
      </svg>

      <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin pt-gutter-xl pb-gutter-lg flex flex-col gap-gutter-xl">
        {/* Main 12-column grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Column 1: BAHA Brand Identity */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <Link
              href="/"
              className="self-start flex items-center gap-3 group"
            >
              <span className="inline-flex items-center justify-center rounded-md bg-light-surface-container-low p-1.5 ring-1 ring-surface-teal/40 shadow-sm">
                <BahaLogo size="mobile" />
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-light-on-primary leading-tight group-hover:text-surface-teal transition-colors">
                  {BRAND.shortName}
                </span>
                <span className="font-body text-body-sm text-light-primary-container">
                  {BRAND.fullName}
                </span>
              </div>
            </Link>

            <p className="font-body text-body-sm text-light-primary-container/85 max-w-md leading-relaxed">
              Human-scale flood passability intelligence and telemetry for Naga City corridors, developed by {BRAND.organization}.
            </p>

            <div className="flex flex-col gap-1.5 font-body text-body-sm text-light-primary-container">
              <div className="inline-flex items-center gap-2">
                <MapPin
                  className="size-4 text-surface-teal shrink-0"
                  aria-hidden="true"
                />
                <span>{BRAND.location}</span>
              </div>
              <a
                href={`mailto:${BRAND.email}`}
                className="self-start inline-flex items-center gap-2 hover:text-light-on-primary underline decoration-surface-teal/70 underline-offset-4 transition-colors"
              >
                <Mail
                  className="size-4 text-surface-teal shrink-0"
                  aria-hidden="true"
                />
                <span>{BRAND.email}</span>
              </a>
            </div>
          </div>

          {/* Column 2: Platform Links */}
          <nav
            aria-label="Platform navigation"
            className="lg:col-span-2 flex flex-col gap-gutter-sm"
          >
            <h2 className="font-mono text-mono-sm uppercase tracking-wider text-surface-teal">
              Platform
            </h2>
            <ul className="flex flex-col gap-2">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-label text-label-sm text-light-primary-container hover:text-light-on-primary transition-colors duration-state-change"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Updates & Governance */}
          <nav
            aria-label="Updates and legal navigation"
            className="lg:col-span-2 flex flex-col gap-gutter-sm"
          >
            <h2 className="font-mono text-mono-sm uppercase tracking-wider text-surface-teal">
              Updates & Portal
            </h2>
            <ul className="flex flex-col gap-2">
              {RESOURCES_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:text-light-on-primary transition-colors duration-state-change"
                  >
                    <span>{link.label}</span>
                    {link.href === '/login' && (
                      <ArrowUpRight className="size-3.5 text-surface-teal" aria-hidden="true" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4: Live Site Visits Telemetry Card */}
          <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
            <h2 className="font-mono text-mono-sm uppercase tracking-wider text-surface-teal">
              Site Activity
            </h2>
            <SiteVisitCounter />
          </div>
        </div>

        {/* Bottom Copyright & Compliance Bar */}
        <div className="pt-gutter-md border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm font-body text-[12px] text-light-primary-container/75">
          <span>
            © {year} {BRAND.organization}. All rights reserved.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-surface-teal shrink-0" aria-hidden="true" />
            <span>Aligned with RA 10173 (Philippine Data Privacy Act)</span>
          </span>
        </div>
      </div>
    </footer>
  );
}