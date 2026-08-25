import type { Metadata, Viewport } from 'next';
import './styles.css';

const siteUrl = 'https://rivai-nasution.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Rivai Fansuri Nasution — Frontend Developer',
    template: '%s | Rivai Fansuri Nasution',
  },
  description: 'Portofolio Rivai Fansuri Nasution, Frontend Developer di Medan dengan pengalaman 5+ tahun membangun 76+ produk berbasis React, Next.js, TypeScript, PWA, dan Web3.',
  applicationName: 'Rivai Fansuri Portfolio',
  authors: [{ name: 'Rivai Fansuri Nasution', url: siteUrl }],
  creator: 'Rivai Fansuri Nasution',
  publisher: 'Rivai Fansuri Nasution',
  category: 'technology',
  keywords: [
    'Rivai Fansuri Nasution',
    'Frontend Developer Indonesia',
    'Frontend Developer Medan',
    'React Developer',
    'Next.js Developer',
    'TypeScript Developer',
    'Web3 Developer',
    'PWA Developer',
    'UI Engineer',
    'Portofolio Frontend Developer',
  ],
  alternates: {
    canonical: '/',
    languages: { 'id-ID': '/' },
  },
  openGraph: {
    type: 'profile',
    locale: 'id_ID',
    url: '/',
    siteName: 'Rivai Fansuri — Frontend Systems',
    title: 'Rivai Fansuri Nasution — Frontend Developer',
    description: '5+ tahun pengalaman dan 76+ produk digital untuk GovTech, EdTech, HealthTech, PWA, dan Web3.',
    firstName: 'Rivai',
    lastName: 'Nasution',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rivai Fansuri Nasution — Frontend Developer',
    description: 'Engineering digital ecosystems with React, Next.js, TypeScript, PWA, and Web3.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#070a09',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: 'Rivai Fansuri Nasution',
      url: siteUrl,
      email: 'mailto:rivaifnasution@gmail.com',
      jobTitle: 'Frontend Developer',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Medan',
        addressCountry: 'ID',
      },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Universitas Brawijaya',
      },
      knowsAbout: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Progressive Web Apps', 'Web3', 'Frontend Engineering', 'UI Development'],
    },
    {
      '@type': 'ProfilePage',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'Rivai Fansuri Nasution — Frontend Developer',
      description: 'Portofolio frontend developer berisi produk digital lintas industri dan ekosistem.',
      inLanguage: 'id-ID',
      mainEntity: { '@id': `${siteUrl}/#person` },
      author: { '@id': `${siteUrl}/#person` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </body>
    </html>
  );
}
