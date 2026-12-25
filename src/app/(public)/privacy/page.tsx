import { BRAND, SITE_URL } from '@/lib/data';
import { JsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Data Privacy Notice (RA 10173)',
  description:
    'How The Gastos Committee (TGC Systems Solutions) collects, uses, secures, and deletes pre-sell inquiry data for BAHA under the Philippine Data Privacy Act of 2012.',
  path: '/privacy',
});

const privacyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Overview', item: `${SITE_URL}/` },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Privacy Notice',
      item: `${SITE_URL}/privacy`,
    },
  ],
};

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={privacyJsonLd} />

      <section className="py-gutter-xl lg:py-section bg-light-surface">
        <div className="max-w-3xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-lg">
            <span className="self-start inline-flex items-center px-3 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              RA 10173 · Starter Privacy Notice
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Data Privacy Notice
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Last updated: December 24, 2026 · Controller: {BRAND.organization}
            </p>
          </div>

          {/* Remove this banner once live backend storage is enabled */}
          <div className="bg-light-surface-container border border-warning/40 rounded-md p-gutter-md font-body text-body-sm text-light-on-surface">
            <strong>Frontend Preview Mode:</strong> Form entries made in this build are saved locally inside your browser (<code className="font-mono text-mono-sm">localStorage</code>) for UI testing and are not transmitted to an external database.
          </div>

          <div className="flex flex-col gap-gutter-md font-body text-body-md text-light-on-surface">
            <section className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg">1. What We Collect</h2>
              <p className="text-light-on-surface-variant">
                In production, the BAHA pre-sell reservation form collects your organization name, contact person, designation, official email, optional phone number, target deployment package, estimated beneficiaries, procurement notes, and priority corridor descriptions.
              </p>
            </section>

            <section className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg">2. Purpose & Legal Basis</h2>
              <p className="text-light-on-surface-variant">
                We process this information based on your explicit consent to evaluate technical fit, coordinate a Naga City corridor site assessment, and prepare a tailored proposal or pilot Terms of Reference. We do not sell inquiry data to third parties.
              </p>
            </section>

            <section className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg">3. Security & Retention</h2>
              <p className="text-light-on-surface-variant">
                Upon production deployment, submissions are transmitted over HTTPS/TLS, checked against automated abuse, and stored in access-controlled PostgreSQL storage accessible only to authorized TGC Systems Solutions personnel. Active inquiries are retained for up to ~24 months after the last engagement unless earlier deletion is requested or longer retention is required by contract or law.
              </p>
            </section>

            <section className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg">4. Your Rights & DPO Contact</h2>
              <p className="text-light-on-surface-variant">
                Under the Data Privacy Act of 2012 (RA 10173), you may request access, correction, objection, portability, or deletion of your submitted data. Direct privacy requests to our Data Protection Officer desk (add named DPO prior to launch) at{' '}
                <a
                  href={`mailto:${BRAND.email}`}
                  className="text-light-primary underline underline-offset-2"
                >
                  {BRAND.email}
                </a>.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}