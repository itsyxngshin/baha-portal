import Link from 'next/link';
import { CloudCog, Radio, Route, TrendingUp } from 'lucide-react';
import { HARDWARE_SPECS, PIPELINE_STAGES, SITE_URL } from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';
import { CorridorTelemetryTable } from '@/components/CorridorTelemetryTable';
import { MockVisual } from '@/components/MockVisual';

export const metadata = pageMetadata({
  title: 'Project Details & IoT Architecture',
  description:
    'Explore BAHA’s 4-stage IoT flood telemetry pipeline, BAHA-S1 prototype hardware overview, and sample Naga City corridor passability data.',
  path: '/project-details',
});

const STAGE_ICONS = {
  radio: Radio,
  cloud: CloudCog,
  trending: TrendingUp,
  route: Route,
} as const;

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Overview', item: `${SITE_URL}/` },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Project Details',
      item: `${SITE_URL}/project-details`,
    },
  ],
};

export default function ProjectDetailsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      {/* Header */}
      <section className="relative overflow-hidden pt-gutter-xl pb-16 lg:pt-section lg:pb-24 bg-light-surface border-b border-light-outline-variant">
        <div className="relative z-10 max-w-page mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-end">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <span className="self-start inline-flex items-center px-3 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              IoT Flood Navigation · System Architecture
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Street-level flood telemetry, built for real-time dispatch.
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              BAHA pairs pole-mounted water-depth sensors with smoothed cloud ingestion and short-horizon trends so Naga City LGUs and commuters act on localized street conditions.
            </p>
          </div>

          <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg grid grid-cols-3 gap-gutter-sm lg:gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-title-lg lg:text-headline-md text-light-primary tabular-nums">
                15m
              </span>
              <span className="font-body text-label-sm lg:text-body-sm text-light-on-surface-variant">
                Target polling
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs border-l border-light-outline-variant pl-gutter-sm lg:pl-gutter-md">
              <span className="font-mono text-title-lg lg:text-headline-md text-light-primary tabular-nums">
                +60m
              </span>
              <span className="font-body text-label-sm lg:text-body-sm text-light-on-surface-variant">
                Trend horizon
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs border-l border-light-outline-variant pl-gutter-sm lg:pl-gutter-md">
              <span className="font-mono text-title-lg lg:text-headline-md text-light-primary tabular-nums">
                4
              </span>
              <span className="font-body text-label-sm lg:text-body-sm text-light-on-surface-variant">
                Depth tiers
              </span>
            </div>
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

      {/* 4-Stage Pipeline */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              How BAHA turns street water into actionable guidance
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Four connected layers bridge physical street sensors to LGU command centers and commuter mobile devices.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {PIPELINE_STAGES.map((stage) => {
              const Icon = STAGE_ICONS[stage.icon];
              return (
                <article
                  key={stage.step}
                  className="h-full bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-label-sm text-light-primary tabular-nums">
                      {stage.step}
                    </span>
                    <Icon className="size-5 text-light-primary" aria-hidden="true" />
                  </div>
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    {stage.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    {stage.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hardware Specifications */}
      <section className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-5">
            <figure className="bg-light-surface-container-low border border-light-outline-variant rounded-md overflow-hidden">
              {/* Swap back to next/image once public/images/baha-s1-unit.webp is ready */}
              <MockVisual
                variant="unit"
                label="BAHA-S1 Prototype Hardware"
                sublabel="Swap: /images/baha-s1-unit.webp"
                heightClass="h-56 lg:h-80"
              />
              <figcaption className="px-gutter-md py-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  BAHA-S1 Prototype Station
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  Solar · Field-Test Build
                </span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-primary">
                Hardware Overview
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Modular street station built for pilot calibration
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Mounts onto roadside poles alongside a local visual/audible beacon. Final enclosure IP rating, battery chemistry, and autonomy specifications are confirmed per site survey.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm lg:gap-gutter-md">
              {HARDWARE_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-1"
                >
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {spec.label}
                  </span>
                  <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                    {spec.value}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {spec.note}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Simulated Corridor Table */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin">
          <CorridorTelemetryTable />
        </div>
      </section>

      {/* Callout */}
      <section className="py-gutter-xl lg:py-section bg-light-surface">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin">
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
                Ready to evaluate BAHA along your priority corridors?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Compare 1, 3, and 5-station bundled packages or reserve a Naga City site assessment.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm lg:gap-gutter-md shrink-0">
              <Link
                href="/presale#packages"
                className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-control bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-primary hover:text-light-on-primary transition-colors"
              >
                Compare Packages
              </Link>
              <Link
                href="/presale#inquiry-form"
                className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-control bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-deep-water transition-colors"
              >
                Request LGU Pilot
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}