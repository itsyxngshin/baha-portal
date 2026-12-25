import Link from 'next/link';
import { getPublishedTeamMembers } from '@/lib/cms-dal';
import { BRAND, PARTNERS, SITE_URL } from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';
import { VisionMissionValues } from '@/components/VisionMissionValues';
import { TeamRosterModal } from '@/components/TeamRosterModal';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Team & Civic Partners',
  description:
    'Meet the founding innovators behind BAHA and The Gastos Committee (TGC Systems Solutions), working with Naga City civic and academic partners.',
  path: '/team',
});

const teamJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Overview', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Team', item: `${SITE_URL}/team` },
  ],
};

const SECTION_LINKS = [
  { href: '#vision-mission', label: 'Vision & Values' },
  { href: '#founding-team', label: 'Founding Team' },
  { href: '#partners', label: 'Partners' },
] as const;

export default async function TeamPage() {
  const members = await getPublishedTeamMembers();

  return (
    <>
      <JsonLd data={teamJsonLd} />

      {/* Mobile-First Hero */}
      <section className="relative overflow-x-clip overflow-y-hidden pt-8 pb-14 sm:pt-gutter-xl sm:pb-16 lg:pt-section lg:pb-24 bg-light-surface border-b border-light-outline-variant">
        <div className="relative z-10 max-w-page mx-auto px-4 sm:px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-gutter-lg lg:gap-gutter-xl items-end">
          <div className="lg:col-span-8 flex flex-col gap-4 sm:gap-gutter-md">
            <span className="self-start inline-flex items-center border-l-2 border-surface-teal pl-2.5 sm:pl-3 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-[0.12em] leading-snug text-light-primary">
              {BRAND.organization}
            </span>

            <h1 className="font-headline font-bold text-[28px] leading-[1.15] sm:text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Technology guiding change for flood-resilient cities.
            </h1>

            <p className="font-body text-sm sm:text-body-md lg:text-body-lg leading-relaxed text-light-on-surface-variant max-w-prose text-pretty">
              Founded in {BRAND.founded} by Bicol University student innovators building street-level flood intelligence with LGUs, CDRRMOs, and local research partners.
            </p>

            {/* Quick Section Jump Links (compact horizontal nav on mobile) */}
            <nav
              aria-label="Page sections"
              className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 font-mono text-[11px] sm:text-xs"
            >
              {SECTION_LINKS.map((item, idx) => (
                <div key={item.href} className="inline-flex items-center gap-4">
                  <a
                    href={item.href}
                    className="py-1 text-light-primary border-b border-surface-teal/60 hover:border-light-primary transition-colors"
                  >
                    {item.label}
                  </a>
                  {idx < SECTION_LINKS.length - 1 && (
                    <span
                      className="text-light-outline-variant select-none"
                      aria-hidden="true"
                    >
                      /
                    </span>
                  )}
                </div>
              ))}
            </nav>
          </div>

          {/* Compact Pilot Base Card: 2-column strip on phones, stacked on desktop */}
          <div className="lg:col-span-4 bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-4 sm:p-gutter-lg grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-gutter-xs items-center lg:items-start">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-light-on-surface-variant">
                Pilot Base
              </span>
              <span className="font-headline text-base sm:text-title-lg text-light-on-surface leading-snug">
                Naga City, Camarines Sur
              </span>
            </div>

            <div className="border-l border-light-outline-variant pl-3 lg:border-l-0 lg:pl-0 lg:pt-1 flex flex-col gap-0.5">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-light-on-surface-variant lg:hidden">
                Roster
              </span>
              <span className="font-mono text-xs sm:text-mono-sm text-light-primary tabular-nums leading-snug">
                {members.length} Founders · {PARTNERS.length} Partner Tracks
              </span>
            </div>
          </div>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full h-8 sm:h-10 lg:h-14 pointer-events-none"
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 28C240 4 480 44 720 24C960 4 1200 38 1440 16V56H0V28Z"
            fill="#3ABBF6"
            fillOpacity="0.16"
          />
          <path
            d="M0 36C280 18 520 50 820 32C1080 16 1260 44 1440 28V56H0V36Z"
            fill="#1EA9E3"
            fillOpacity="0.18"
          />
          <path
            d="M0 44C320 30 620 54 940 40C1180 30 1320 48 1440 38V56H0V44Z"
            fill="#01B7D4"
            fillOpacity="0.14"
          />
        </svg>
      </section>

      <div id="vision-mission" className="scroll-mt-24">
        <VisionMissionValues />
      </div>

      {/* Founding Team Roster */}
      <section
        id="founding-team"
        className="scroll-mt-24 py-10 sm:py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-page mx-auto px-4 sm:px-gutter-md lg:px-page-margin flex flex-col gap-6 sm:gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col gap-1.5 sm:gap-gutter-xs max-w-2xl">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-mono-sm uppercase tracking-[0.12em] text-light-primary">
              <span className="w-4 h-[2px] bg-surface-teal" aria-hidden="true" />
              <span>People Behind BAHA</span>
            </span>
            <h2 className="font-headline text-2xl sm:text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Founding team
            </h2>
            <p className="font-body text-sm sm:text-body-md text-light-on-surface-variant text-pretty">
              Tap any founder profile to view background and pilot responsibilities.
            </p>
          </div>

          <TeamRosterModal members={members} />
        </div>
      </section>

      {/* Partners */}
      <section
        id="partners"
        className="scroll-mt-24 py-10 sm:py-gutter-xl lg:py-section bg-light-surface-container"
      >
        <div className="max-w-page mx-auto px-4 sm:px-gutter-md lg:px-page-margin flex flex-col gap-6 sm:gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-gutter-md">
            <div className="flex flex-col gap-1.5 sm:gap-gutter-xs max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-mono-sm uppercase tracking-[0.12em] text-light-primary">
                <span className="w-4 h-[2px] bg-surface-teal" aria-hidden="true" />
                <span>Institutional Ecosystem</span>
              </span>
              <h2 className="font-headline text-2xl sm:text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Civic, technical, and academic partners
              </h2>
              <p className="font-body text-sm sm:text-body-md text-light-on-surface-variant text-pretty">
                Sensor placement, geohazard mapping, and model calibration are grounded in regional agency collaboration.
              </p>
            </div>
            <Link
              href="/presale#inquiry-form"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-gutter-lg py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water transition-colors"
            >
              Partner With Us
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-gutter-md lg:gap-gutter-lg items-stretch">
            {PARTNERS.map((partner) => (
              <article
                key={partner.title}
                className="h-full bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-4 sm:p-gutter-md lg:p-gutter-lg flex flex-col gap-1.5 sm:gap-gutter-xs"
              >
                <h3 className="font-headline text-base sm:text-title-md text-light-on-surface">
                  {partner.title}
                </h3>
                <p className="font-body text-sm sm:text-body-sm leading-relaxed text-light-on-surface-variant">
                  {partner.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}