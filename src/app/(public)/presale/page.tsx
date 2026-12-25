import { headers } from 'next/headers';
import { isLiveDbEnabled } from '@/lib/data-mode';
import { isTurnstileConfigured } from '@/lib/security';
import { BadgeCheck, MapPin, SlidersHorizontal } from 'lucide-react';
import {
  ONBOARDING_TIMELINE,
  PROCUREMENT_FAQS,
  SITE_URL,
} from '@/lib/data';

import { JsonLd, pageMetadata } from '@/lib/seo';
import { PresaleInteractive } from '@/components/PresaleInteractive';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'Pre-Sell Pilot & LGU Packages',
  description:
    'Reserve an early-access BAHA IoT flood telemetry pilot in Naga City. Compare v2.0 bundled packages (₱75,000 Pilot to ₱980,000 City-Wide) and estimate commuter impact.',
  path: '/presale',
});

const BENEFITS = [
  {
    icon: MapPin,
    title: 'Priority Corridor Survey',
    description:
      'Field engineers inspect high-risk intersections, drainage choke points, and pole mounting options ahead of general orders.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Co-Designed Dispatch Alerts',
    description:
      'Configure custom depth thresholds, CDRRMO webhook triggers, and human-scale SMS advisories around your local operations.',
  },
  {
    icon: BadgeCheck,
    title: 'Locked Pilot-Term Pricing',
    description:
      'Early cohort partners lock in the quoted Year 1 hardware-plus-SaaS rate for 12 months with pilot credit toward upgrades.',
  },
];

const presaleJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Overview', item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Pre-Sell & Packages',
        item: `${SITE_URL}/presale`,
      },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PROCUREMENT_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  },
];

export default async function PresalePage() {
  const liveMode = isLiveDbEnabled('inquiries');
  const turnstileSiteKey = isTurnstileConfigured()
    ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    : undefined;
  const nonce =
    liveMode && turnstileSiteKey
      ? (await headers()).get('x-nonce') ?? undefined
      : undefined;
      
  return (
    <>
      <JsonLd data={presaleJsonLd} />

      {/* Header */}
      <section className="relative overflow-hidden pt-gutter-xl pb-16 lg:pt-section lg:pb-24 bg-light-surface border-b border-light-outline-variant">
        <div className="relative z-10 max-w-page mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-end">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <span className="self-start inline-flex items-center px-3 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              Early Pilot Program · Naga City Cohort
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Reserve early-access flood telemetry for your corridors.
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Lock in priority sensor allocation, co-design CDRRMO alert thresholds, and choose an all-in IoT + SaaS tier ahead of monsoon deployment.
            </p>
          </div>

          <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg grid grid-cols-3 gap-gutter-sm lg:gap-gutter-md">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-title-md lg:text-title-lg text-light-primary tabular-nums">
                ₱75k
              </span>
              <span className="font-body text-label-sm lg:text-body-sm text-light-on-surface-variant">
                Pilot PoC
              </span>
            </div>
            <div className="flex flex-col gap-0.5 border-l border-light-outline-variant pl-gutter-sm lg:pl-gutter-md">
              <span className="font-mono text-title-md lg:text-title-lg text-light-primary tabular-nums">
                ₱690k
              </span>
              <span className="font-body text-label-sm lg:text-body-sm text-light-on-surface-variant">
                3-Node Y1
              </span>
            </div>
            <div className="flex flex-col gap-0.5 border-l border-light-outline-variant pl-gutter-sm lg:pl-gutter-md">
              <span className="font-mono text-title-md lg:text-title-lg text-light-primary tabular-nums">
                ₱450k
              </span>
              <span className="font-body text-label-sm lg:text-body-sm text-light-on-surface-variant">
                3-Node Y2+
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

      {/* Benefits */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Why join the pre-sell cohort
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Designed for LGUs, CDRRMOs, and private institutions preparing street-level readiness ahead of heavy rainfall months.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="h-full bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm">
                    <Icon className="size-5 text-light-primary shrink-0" aria-hidden="true" />
                    <h3 className="font-headline text-title-md text-light-on-surface">
                      {item.title}
                    </h3>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Packages + Calculator + Mock Form */}
      <section className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin">
          <PresaleInteractive />
        </div>
      </section>

      {/* 4-Week Onboarding & Procurement FAQ */}
      <section className="py-gutter-xl lg:py-section bg-light-surface-container">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-primary">
                Deployment Roadmap
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                From reservation to pilot telemetry in ~4 weeks
              </h2>
            </div>

            <ol className="flex flex-col gap-gutter-sm">
              {ONBOARDING_TIMELINE.map((step) => (
                <li
                  key={step.phase}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-0.5"
                >
                  <span className="font-mono text-label-sm text-light-primary tabular-nums">
                    {step.phase}
                  </span>
                  <span className="font-headline text-title-md text-light-on-surface">
                    {step.title}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {step.description}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-primary">
                Procurement FAQ
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Common questions from LGUs & institutional buyers
              </h2>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {PROCUREMENT_FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md group"
                >
                  <summary className="font-headline text-title-md text-light-on-surface cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{faq.question}</span>
                    <span className="font-mono text-light-primary text-title-md group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-gutter-sm pt-gutter-sm border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}