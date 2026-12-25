import type { Metadata } from 'next';
import { Poppins, Source_Code_Pro } from 'next/font/google';
import { JsonLd } from '@/lib/seo';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://baha.tgcsystems.ph';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'BAHA — Street-Level Flood Navigation for Naga City',
    template: '%s | BAHA · TGC Systems Solutions',
  },
  description:
    'BAHA deploys street-level IoT flood-height telemetry and safe-route guidance for LGUs, CDRRMOs, and daily commuters in Naga City.',
  openGraph: {
    siteName: 'BAHA by TGC Systems Solutions',
    locale: 'en_PH',
    type: 'website',
  },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'The Gastos Committee Systems Solutions Inc.',
  alternateName: 'TGC Systems Solutions',
  url: SITE_URL,
  email: 'tgcsystemssolutionsinc@gmail.com',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Naga City',
    addressRegion: 'Camarines Sur',
    addressCountry: 'PH',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} ${sourceCodePro.variable}`}>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-control focus:bg-light-primary focus:text-light-on-primary focus:font-label focus:text-label-sm"
        >
          Skip to main content
        </a>
        <JsonLd data={orgJsonLd} />
        {children}
      </body>
    </html>
  );
}