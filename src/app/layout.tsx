import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getSiteSettings } from '@/lib/data';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://kl-study-hub.vercel.app';
const isVercelProduction = process.env.VERCEL === '1';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'KL Study Hub — B.Tech Notes, Community & Internships',
    template: '%s | KL Study Hub',
  },
  description:
    'Curated B.Tech study materials, topic community feeds, WhatsApp links, and regularly updated internships for KL University students. Zero login required.',
  openGraph: {
    title: 'KL Study Hub — B.Tech Notes, Community & Internships',
    description:
      'Curated B.Tech notes, PYQs, lab manuals, community roadmaps, and verified internships for KL University students.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'KL Study Hub',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KL Study Hub',
    description:
      'Curated B.Tech study materials, community feeds & verified internships for KL University students.',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, isDemoMode } = await getSiteSettings();

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Navbar siteName={settings.site_name} />
        {isDemoMode ? (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900">
            Preview mode: displaying sample data until Supabase env vars are configured.
          </div>
        ) : null}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">{children}</main>
        <Footer />
        {isVercelProduction ? (
          <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}
