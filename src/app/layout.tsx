import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppFloatingButton from '@/components/WhatsAppFloatingButton';
import { ACADEMY_CONFIG } from '@/lib/constants';

export const viewport: Viewport = {
  themeColor: '#1E3A8A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5
};

const TITLE = `${ACADEMY_CONFIG.shortName} | Pakistan Army, Navy, PAF & ISSB Preparation`;

export const metadata: Metadata = {
  metadataBase: new URL(`https://${ACADEMY_CONFIG.domain}`),
  title: TITLE,
  description: `Official online LMS of ${ACADEMY_CONFIG.shortName} (${ACADEMY_CONFIG.domain}). Initial computer tests, verbal & non-verbal intelligence, 10-second WAT and complete ISSB preparation.`,
  keywords: [
    'Pakistan Army initial test preparation',
    'PMA Long Course preparation',
    'PAF GDP CAE preparation',
    'Pakistan Navy PN Cadet',
    'ISSB preparation online',
    'Verbal Non Verbal Intelligence Tests',
    ACADEMY_CONFIG.domain
  ],
  authors: [{ name: ACADEMY_CONFIG.shortName }],
  openGraph: {
    title: TITLE,
    description: `Online LMS for Army, Navy, PAF & ISSB preparation by ${ACADEMY_CONFIG.shortName}.`,
    url: `https://${ACADEMY_CONFIG.domain}`,
    siteName: ACADEMY_CONFIG.shortName,
    locale: 'en_PK',
    type: 'website'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased bg-[#F5F7FF] text-slate-900 selection:bg-accent selection:text-white">
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppFloatingButton />
      </body>
    </html>
  );
}
