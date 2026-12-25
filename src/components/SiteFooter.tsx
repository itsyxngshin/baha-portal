import Link from 'next/link';
import { BRAND } from '@/lib/data';

const FOOTER_LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/project-details', label: 'Project Details' },
  { href: '/team', label: 'Team' },
  { href: '/presale', label: 'Pre-Sell & Packages' },
  { href: '/privacy', label: 'Privacy Notice' },
  { href: '/login', label: 'Team Portal (Demo)' },
];

export function SiteFooter() {
  return (
    <footer className="bg-deep-water text-light-on-primary py-gutter-lg lg:py-gutter-xl">
      <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md lg:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-headline text-title-md text-light-on-primary">
            {BRAND.shortName} · {BRAND.fullName}
          </span>
          <span className="font-body text-body-sm text-light-primary-container">
            {BRAND.organization} · {BRAND.location} ·{' '}
            <a
              href={`mailto:${BRAND.email}`}
              className="underline decoration-surface-teal/70 underline-offset-2 hover:text-light-on-primary"
            >
              {BRAND.email}
            </a>
          </span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-xs"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-label text-label-sm text-light-primary-container hover:text-light-on-primary transition-colors duration-state-change"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}