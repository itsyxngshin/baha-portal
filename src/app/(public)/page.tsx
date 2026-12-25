import Link from 'next/link';
import { VisionMissionValues } from '@/components/VisionMissionValues';
import { Bus, Landmark, Truck } from 'lucide-react';
import {
  ADDON_STATION,
  BRAND,
  DEPTH_TIERS,
  PACKAGES,
  PARTNERS,
  SITE_URL,
  VALUE_PILLARS,
} from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';
import { CorridorPreview } from '@/components/CorridorPreview';
import { MockVisual } from '@/components/MockVisual';

export const metadata = pageMetadata({
  title: 'Street-Level Flood Navigation for Naga City',
  description:
    'BAHA deploys street-level IoT flood-height sensors and human-scale passability alerts for LGUs, CDRRMOs, and daily commuters in Naga City.',
  path: '/',
});

const PILLAR_ICONS = {
  landmark: Landmark,
  truck: Truck,
  bus: Bus,
} as const;

const homeJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${BRAND.shortName} · ${BRAND.fullName}`,
    url: SITE_URL,
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${BRAND.shortName} (${BRAND.fullName})`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web, Android, iOS',
    areaServed: 'Naga City, Camarines Sur, Philippines',
    description:
      'Street-level flood-height telemetry, human-scale passability indicators, and fixed-route PUV detour guidance.',
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd} />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-gutter-xl pb-16 lg:pt-section lg:pb-24 border-b border-light-outline-variant bg-light-surface">
        <svg
          className="hidden xl:block absolute left-3 top-12 w-5 h-56 opacity-35 pointer-events-none"
          viewBox="0 0 20 224"
          fill="none"
          aria-hidden="true"
        >
          <line x1="0" y1="8" x2="14" y2="8" stroke="#1B4FA0" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="28" x2="8" y2="28" stroke="#1B4FA0" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="48" x2="14" y2="48" stroke="#1B4FA0" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="68" x2="8" y2="68" stroke="#1B4FA0" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="88" x2="14" y2="88" stroke="#01B7D4" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="108" x2="8" y2="108" stroke="#01B7D4" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="128" x2="14" y2="128" stroke="#01B7D4" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="148" x2="8" y2="148" stroke="#1EA9E3" strokeWidth="2" strokeLinecap="round" />
          <line x1="0" y1="168" x2="14" y2="168" stroke="#1EA9E3" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <div className="relative z-10 max-w-page mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-md lg:gap-gutter-lg">
            <span className="self-start inline-flex items-center px-3 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              Naga City FloodTech Network
            </span>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Street-level flood height before you dispatch.
            </h1>

            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              BAHA deploys IoT flood-height sensors along Naga City streets to give LGUs, CDRRMOs, and private institutions real-time water depth trends—while guiding daily commuters onto safer fixed-route detours.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm sm:gap-gutter-md">
              <Link
                href="/presale#packages"
                className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water transition-colors duration-state-change"
              >
                Explore Sensor Packages
              </Link>
              <Link
                href="/project-details"
                className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-control bg-light-surface-container-low text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container transition-colors duration-state-change"
              >
                View Project Details
              </Link>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Aligned with civic &amp; research partners
              </span>
              <p className="font-body text-body-sm text-light-on-surface">
                {PARTNERS.map((p) => p.title).join(' · ')}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <CorridorPreview />
          </div>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full h-12 lg:h-16 pointer-events-none"
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 32C240 6 480 50 720 26C960 2 1200 42 1440 18V64H0V32Z" fill="#3ABBF6" fillOpacity="0.16" />
          <path d="M0 40C280 20 520 56 820 36C1080 18 1260 50 1440 32V64H0V40Z" fill="#1EA9E3" fillOpacity="0.18" />
          <path d="M0 50C320 34 620 60 940 44C1180 34 1320 54 1440 42V64H0V50Z" fill="#01B7D4" fillOpacity="0.14" />
        </svg>
      </section>

      {/* Value Pillars */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Built for institutional readiness and everyday commute safety.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Unlike broad regional advisories, BAHA measures water depth at the exact street level where decisions happen.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {VALUE_PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.icon];
              return (
                <article
                  key={pillar.id}
                  className="h-full bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <header className="flex items-center gap-gutter-sm">
                    <Icon className="size-6 text-light-primary shrink-0" aria-hidden="true" />
                    <h3 className="font-headline text-title-md lg:text-title-lg text-light-on-surface">
                      {pillar.title}
                    </h3>
                  </header>
                  <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Human-Scale Depth Reference */}
      <section className="py-gutter-xl lg:py-section bg-light-surface border-t border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-5">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg overflow-hidden">
              {/* Swap back to next/image once public/images/baha-isometric.webp is ready */}
              <MockVisual
                variant="diagram"
                label="Isometric Corridor & Depth Map"
                sublabel="Swap: /images/baha-isometric.webp"
                heightClass="h-64 lg:h-80"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Telemetry translated into human-scale passability.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Every ultrasonic station pairs centimeter readings with familiar Filipino depth tags so responders and commuters can interpret road conditions quickly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
              {DEPTH_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex flex-col">
                    <span className="font-headline text-title-md text-light-on-surface">
                      {tier.label}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {tier.guidance}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-mono-md tabular-nums ${
                      tier.tone === 'success'
                        ? 'text-success'
                        : tier.tone === 'warning'
                          ? 'text-warning'
                          : 'text-light-error'
                    }`}
                  >
                    {tier.range}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Deployment Packages Preview */}
      <section
        id="packages"
        className="py-gutter-xl lg:py-section bg-light-surface-container border-t border-light-outline-variant scroll-mt-24"
      >
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm lg:gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Bundled deployment packages for LGUs and institutions.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                All-in IoT hardware, system integration, platform access, and onboarding—from a 1-node pilot to a 5-station city corridor.
              </p>
            </div>
            <span className="font-mono text-mono-sm text-light-primary tabular-nums">
              Add-on: {ADDON_STATION.y1Price} · {ADDON_STATION.renewal}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {PACKAGES.filter((p) => p.value !== 'citywide-5').map((pkg) => (
              <article
                key={pkg.value}
                className={`h-full bg-light-surface-container-low rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md border ${
                  pkg.recommended
                    ? 'border-2 border-light-primary'
                    : 'border-light-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline text-title-lg text-light-on-surface">
                      {pkg.name}
                    </h3>
                    {pkg.recommended && (
                      <span className="px-2.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-mono-md text-light-primary tabular-nums">
                    {pkg.y1PriceLabel} · {pkg.stationsLabel}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {pkg.renewalLabel}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {pkg.summary}
                  </p>
                </div>

                <Link
                  href="/presale#inquiry-form"
                  className={`w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-control font-label text-label-lg transition-colors duration-state-change ${
                    pkg.recommended
                      ? 'bg-light-primary text-light-on-primary hover:bg-deep-water'
                      : 'bg-light-surface-container-low text-light-primary border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  {pkg.ctaLabel}
                </Link>
              </article>
            ))}
          </div>

          <div className="flex justify-center">
            <Link
              href="/presale#packages"
              className="font-label text-label-lg text-light-primary underline underline-offset-4 hover:text-deep-water"
            >
              Compare all 4 packages (including 5-Station City-Wide) &amp; run the ROI estimator →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}