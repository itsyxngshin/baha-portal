import Link from 'next/link';
import { getPublishedNews } from '@/lib/cms-dal';
import { SITE_URL } from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'News & Pilot Updates',
  description:
    'Latest field updates, LGU pilot announcements, and community milestones from BAHA and TGC Systems Solutions.',
  path: '/news',
});

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Overview', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'News', item: `${SITE_URL}/news` },
  ],
};

function formatDate(iso: string | null): string {
  if (!iso) return 'Draft';
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date(iso));
}

export default async function NewsIndexPage() {
  const posts = await getPublishedNews();

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <section className="py-gutter-xl lg:py-section bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-sm">
          <span className="self-start px-3 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
            BAHA Newsroom
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
            Field updates, pilot milestones & advisories.
          </h1>
        </div>
      </section>

      <section className="py-gutter-xl lg:py-section bg-light-surface-container">
        <div className="max-w-page mx-auto px-gutter-md lg:px-page-margin">
          {posts.length === 0 ? (
            <p className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl font-body text-body-md text-light-on-surface-variant">
              No published news updates yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="h-full bg-light-surface-container-low border border-light-outline-variant border-l-2 border-l-surface-teal rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {post.category.replace('_', ' ')}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {formatDate(post.publishedAt)}
                      </span>
                    </div>
                    <h2 className="font-headline text-title-lg text-light-on-surface mt-1">
                      <Link
                        href={`/news/${post.slug}`}
                        className="hover:text-light-primary transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {post.excerpt}
                    </p>
                  </div>

                  <Link
                    href={`/news/${post.slug}`}
                    className="font-label text-label-sm text-light-primary hover:text-deep-water"
                  >
                    Read update →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}