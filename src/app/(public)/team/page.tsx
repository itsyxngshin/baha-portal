import Link from 'next/link';
import { BRAND, PARTNERS, SITE_URL, TEAM_MEMBERS } from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';
import { TeamRosterModal } from '@/components/TeamRosterModal';

export const metadata = pageMetadata({
  title: 'Team & Civic Partners',
  description:
    'Meet the founding innovators behind BAHA and The Gastos Committee (TGC Systems Solutions), working with Naga City civic and academic partners.',
  path: '/team',
});

const CORE_VALUES = [
  {
    title: 'Empathy in Innovation',
    description: 'Technology should speak the language of the people it protects.',
  },
  {
    title: 'Proactive Foresight',
    description: 'We anticipate crises, not just react to them.',
  },
  {
    title: 'Economic Dignity',
    description: 'Mobility is directly tied to survival for the financially vulnerable.',
  },
  {
    title: 'Collective Resilience',
    description: 'We bridge citizens and local government against climate challenges.',
  },
];

const teamJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Overview', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Team', item: `${SITE_URL}/team` },
  ],
};

export default function TeamPage() {
  return (
    <>
      <JsonLd data={teamJsonLd} />

      {/* Header */}
      <section className="relative overflow-hidden pt-gutter-xl pb-16 lg:pt-section lg:pb-24 bg-light-surface border-b border-light-outline-variant">
        <div className="relative z-10 max-w-page mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-end">
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            <span className="self-start inline-flex items-center px-3 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              {BRAND.organization}
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Technology guiding change for flood-resilient cities.
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Founded in {BRAND.founded} by Bicol University student innovators building street-level flood intelligence with LGUs, CDRRMOs, and local research partners.
            </p>
          </div>

          <div className="lg:col-span-4 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Pilot Base
            </span>
            <span className="font-headline text-title-lg text-light-on-surface">
              Naga City, Camarines Sur
            </span>
            <span className="font-mono text-mono-sm text-light-primary tabular-nums">
              {TEAM_MEMBERS.length} Founders · {PARTNERS.length} Partner Tracks
            </span>
          </div>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full h-10 lg:h-14 pointer-events-none"
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 28C240 4 480 44 720 24C960 4 1200 38 1440 16V56H0V28Z" fill="#3ABBF6" fillOpacity="0.16" />
          <path d="M0 36C280 18 520 50 820 32C1080 16 1260 44 1440 28V56H0V36Z" fill="#1EA9E3" fillOpacity="0.18" />
          <path d="M0 44C320 30 620 54 940 40C1180 30 1320 48 1440 38V56H0V44Z" fill="#01B7D4" fillOpacity="0.14" />
        </svg>
      </section>

      {/* Vision, Mission & Core Values */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl">
            <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-light-primary">Vision</span>
              <h2 className="font-headline text-title-lg lg:text-headline-md text-light-on-surface text-balance">
                A resilient, forward-thinking community where no storm washes away a commuter’s safety or daily livelihood.
              </h2>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-light-primary">Mission</span>
              <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant text-pretty">
                To deliver innovative, real-time flood and disaster responsive solutions that empower daily wage commuters to travel safely and protect their livelihoods, and equip local communities and LGUs with street-level guidance to bypass delays, improve preparedness, and sustain transit operations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md items-stretch">
            {CORE_VALUES.map((val) => (
              <article
                key={val.title}
                className="h-full bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs"
              >
                <h3 className="font-headline text-title-md text-light-on-surface">
                  {val.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {val.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Founding Team Roster */}
      <section className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Founding team
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Select any founder profile to view background and pilot responsibilities.
            </p>
          </div>

          <TeamRosterModal members={TEAM_MEMBERS} />
        </div>
      </section>

      {/* Partners */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Civic, technical, and academic partners
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Sensor placement, geohazard mapping, and model calibration are grounded in regional agency collaboration.
              </p>
            </div>
            <Link
              href="/presale#inquiry-form"
              className="w-full sm:w-auto inline-flex items-center justify-center px-gutter-lg py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water transition-colors"
            >
              Partner With Us
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {PARTNERS.map((partner) => (
              <article
                key={partner.title}
                className="h-full bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs"
              >
                <h3 className="font-headline text-title-md text-light-on-surface">
                  {partner.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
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