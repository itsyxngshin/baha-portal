import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublishedNewsBySlug } from '@/lib/cms-dal';
import { BRAND, SITE_URL } from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';
import { SafeMarkdown } from '@/components/SafeMarkdown';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedNewsBySlug(slug);
  if (!post) {
    return pageMetadata({
      title: 'Update Not Found',
      description: 'Requested BAHA news post could not be found.',
      path: `/news/${slug}`,
      noindex: true,
    });
  }
  return pageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: `/news/${post.slug}`,
  });
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedNewsBySlug(slug);
  if (!post) notFound();

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt ?? undefined,
    publisher: { '@type': 'Organization', name: BRAND.organization },
    mainEntityOfPage: `${SITE_URL}/news/${post.slug}`,
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />

      <article className="py-gutter-xl lg:py-section bg-light-surface">
        <div className="max-w-3xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg">
          <Link
            href="/news"
            className="self-start font-label text-label-sm text-light-primary hover:text-deep-water underline underline-offset-2"
          >
            ← All News & Updates
          </Link>

          <header className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-lg">
            <span className="self-start px-2.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              {post.category.replace('_', ' ')}
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {post.title}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {post.excerpt}
            </p>
            {post.publishedAt && (
              <time
                dateTime={post.publishedAt}
                className="font-mono text-mono-sm text-light-on-surface-variant"
              >
                Published {new Intl.DateTimeFormat('en-PH', { dateStyle: 'long' }).format(new Date(post.publishedAt))}
              </time>
            )}
          </header>

          <SafeMarkdown content={post.bodyMd} />
        </div>
      </article>
    </>
  );
}