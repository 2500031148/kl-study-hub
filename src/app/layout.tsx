import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';
import { Footer } from '@/components/Footer';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { SearchShortcut } from '@/components/SearchShortcut';
import { getSiteSettings } from '@/lib/data';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://kl-study-hub-ssa1.vercel.app').replace(
  /\/$/,
  ''
);
const isVercelProduction = process.env.VERCEL === '1';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#9f1239' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'KL Study Hub — KL University B.Tech Notes, PYQs & Internships',
    template: '%s | KL Study Hub',
  },
  description:
    'Free KL University (KLU) B.Tech study hub: curated notes, PYQs, lab manuals, community updates, and weekly verified internships for CSE, CS&IT, AI&DS, ECE & 1st-year students.',
  keywords: [
    'KL Study Hub',
    'KL University notes',
    'KLU B.Tech notes',
    'KL University PYQs',
    'KL University internships',
    'KLU study materials',
    'KL University question papers',
    'CSE notes KLU',
    'LACE notes KL University',
  ],
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'VcFIDH4gcsZ-DkssgkebSPeS81ktUS9yK-sq27u-iuw',
  },
  appleWebApp: {
    capable: true,
    title: 'KL Study Hub',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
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

const THEME_INIT_SCRIPT = `(function(){try{var k='kl_study_hub_theme';var s=localStorage.getItem(k);var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;if(d){r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.style.colorScheme='light';}}catch(e){}})();`;

const SPEED_INSIGHTS_INIT_SCRIPT = `window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments);};`;

const SITE_JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'KL Study Hub',
  url: siteUrl,
  description:
    'Free KL University B.Tech notes, PYQs, lab manuals, community updates, and weekly curated internships.',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/study-hub?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, isDemoMode } = await getSiteSettings();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SITE_JSON_LD }} />
      </head>
      <body className="flex min-h-screen flex-col overflow-x-clip">
        <Navbar siteName={settings.site_name} />
        {isDemoMode ? (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900">
            Preview mode: displaying sample data until Supabase env vars are configured.
          </div>
        ) : null}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:py-8 lg:px-6 lg:py-10">{children}</main>
        <Footer />
        <BottomNav />
        <SearchShortcut />
        <ServiceWorkerRegister />
        {isVercelProduction ? (
          <>
            <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
            <Script id="vercel-speed-insights-init" strategy="afterInteractive">
              {SPEED_INSIGHTS_INIT_SCRIPT}
            </Script>
            <Script src="/_vercel/speed-insights/script.js" strategy="afterInteractive" />
          </>
        ) : null}
      </body>
    </html>
  );
}
