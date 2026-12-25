import { getPublishedChangelogs } from '@/lib/cms-dal';
import { SITE_URL } from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';
import { SafeMarkdown } from '@/components/SafeMarkdown';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Changelog & Release Notes',
  description:
    'Platform updates, web portal milestones, and upcoming mobile/IoT releases for BAHA.',
  path: '/changelog',
});

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Overview', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Changelog', item: `${SITE_URL}/changelog` },
  ],
};

export default async function ChangelogPage() {
  const entries = await getPublishedChangelogs();

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <section className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-sm">
          <span className="self-start px-3 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
            Product Releases
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
            BAHA Changelog
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
            Versioned web portal, mobile app, and pilot hardware release notes published by TGC Systems Solutions.
          </p>
        </div>
      </section>

      <section className="py-gutter-xl lg:py-section bg-light-surface-container">
        <div className="max-w-3xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-title-md text-light-primary tabular-nums">
                    {entry.version}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {entry.releaseType}
                  </span>
                </div>
                {entry.releasedAt && (
                  <time
                    dateTime={entry.releasedAt}
                    className="font-mono text-mono-sm text-light-on-surface-variant"
                  >
                    {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date(entry.releasedAt))}
                  </time>
                )}
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {entry.title}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {entry.summary}
                </p>
              </div>

              <SafeMarkdown content={entry.bodyMd} />
            </article>
          ))}
        </div>
      </section>
    </>
  );
}