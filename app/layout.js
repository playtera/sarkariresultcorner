import './globals.css';

import { Suspense } from 'react';
import Script from 'next/script';

export const metadata = {
  title: 'Sarkari Result 2026 - SarkariResultCorner | Latest Govt Jobs, Admit Cards & Results',
  description: 'SarkariResultCorner.com: India\'s most trusted portal for Sarkari Result 2026, Sarkari Naukri, Admit Card, Answer Key & Online Form for SSC, UPSC, RRB, IBPS & State PSC.',
  keywords: 'Sarkari Result 2026, Sarkari Naukri, Latest Govt Jobs, Admit Card 2026, Answer Key, Online Form, SSC CGL, RRB NTPC, UPSC, IBPS PO, State PSC Results',
  authors: [{ name: 'SarkariResultCorner Team' }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  alternates: {
    canonical: 'https://sarkariresultcorner.com',
  },
  openGraph: {
    title: 'Sarkari Result 2026 - SarkariResultCorner | Latest Govt Jobs, Admit Cards & Results',
    description: 'India\'s trusted portal for Sarkari Result 2026, Sarkari Naukri, Admit Card & Online Form for SSC, UPSC, RRB, IBPS, Bank & State PSC exams. Updated daily.',
    url: 'https://sarkariresultcorner.com',
    siteName: 'SarkariResultCorner',
    images: [
      {
        url: 'https://sarkariresultcorner.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SarkariResultCorner – India\'s Sarkari Result & Government Jobs Portal 2026',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sarkari Result 2026 - SarkariResultCorner | Latest Govt Jobs, Admit Cards & Results',
    description: 'India\'s trusted portal for Sarkari Result 2026, Sarkari Naukri, Admit Card & Online Form for SSC, UPSC, RRB, IBPS, Bank & State PSC exams.',
    images: ['https://sarkariresultcorner.com/og-image.png'],
    site: '@SarkariResultCorner',
    creator: '@SarkariResultCorner',
  },
  icons: {
    icon: [
      { url: '/favicon_io/favicon.ico' },
      { url: '/favicon_io/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon_io/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/favicon_io/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/favicon_io/site.webmanifest',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <meta name="geo.region" content="IN" />
        <meta name="geo.country" content="India" />
        <meta name="language" content="English" />
        <meta name="revisit-after" content="1 day" />

        <link rel="me" href="https://t.me/sarkariresult_corner" />
        <link rel="shortcut icon" href="/favicon_io/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/favicon_io/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon_io/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon_io/favicon-16x16.png" />
        <link rel="manifest" href="/favicon_io/site.webmanifest" />
        {/* Google AdSense Preconnects */}
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://googleads.g.doubleclick.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        {/* Interaction & Idle-driven AdSense Script - Keeps TBT low and prevents third-party cookie flags during initial audit */}
        <Script
          id="adsbygoogle-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var loaded = false;
                function loadAds() {
                  if (loaded) return;
                  loaded = true;
                  ['scroll', 'pointerdown', 'touchstart', 'keydown'].forEach(function(e) {
                    window.removeEventListener(e, loadAds, { passive: true });
                  });
                  var s = document.createElement('script');
                  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2635309868525139';
                  s.crossOrigin = 'anonymous';
                  s.async = true;
                  document.head.appendChild(s);
                }
                ['scroll', 'pointerdown', 'touchstart', 'keydown'].forEach(function(e) {
                  window.addEventListener(e, loadAds, { passive: true, once: true });
                });
                if ('requestIdleCallback' in window) {
                  window.requestIdleCallback(function() { setTimeout(loadAds, 3500); });
                } else {
                  setTimeout(loadAds, 4000);
                }
              })();
            `
          }}
        />
        {/* Google Structured Metadata Schema for Searchbox and Organization info */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "SarkariResultCorner",
                "url": "https://sarkariresultcorner.com",
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://sarkariresultcorner.com/?s={search_term_string}",
                  "query-input": "required name=search_term_string"
                }
              },
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "SarkariResultCorner",
                "url": "https://sarkariresultcorner.com",
                "logo": "https://sarkariresultcorner.com/app_logo_new.png",
                "sameAs": [
                  "https://t.me/sarkariresult_corner"
                ]
              }
            ])
          }}
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

