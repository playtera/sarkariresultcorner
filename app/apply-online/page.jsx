import React from 'react';
import { getMergedPosts } from '@/lib/postsData';
import ApplyOnlineClient from './ApplyOnlineClient';

export const metadata = {
  title: 'Sarkari Result Apply Online 2026: Official Portal, Form Guide & Direct Links',
  description: 'Sarkari Result Apply Online 2026 official gateway. Step-by-step guidance on how to fill government online forms, OTR registration, photo-signature resizing (20-50KB), payment refund rules, and direct links.',
  keywords: [
    'Sarkari Result Apply Online',
    'Sarkari Result Online Form 2026',
    'Sarkari Job Apply Online',
    'How to fill sarkari form online',
    'Sarkari Naukri Apply Online',
    'Sarkari form photo signature size 20kb 50kb',
    'OTR Registration process',
    'Sarkari Result direct apply links',
    'Admit card download portal',
    'Government job online application guide',
    'Sarkari Result 2026',
    'Sarkari Result latest vacancies',
    'Free job alert apply online',
    'Sarkari Result exam form',
    'Sarkari Result official portal'
  ],
  alternates: {
    canonical: 'https://sarkariresultcorner.com/apply-online',
  },
  openGraph: {
    title: 'Sarkari Result Apply Online 2026: Official Portal & Online Form Guide',
    description: 'Instant official links, step-by-step online form guidance, document resizing rules, and payment failure solutions.',
    url: 'https://sarkariresultcorner.com/apply-online',
    siteName: 'SarkariResultCorner.com',
    images: [
      {
        url: 'https://sarkariresultcorner.com/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Sarkari Result Apply Online 2026',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sarkari Result Apply Online 2026: Official Portal, Form Guide & Direct Links',
    description: 'Direct official application links, step-by-step guidance on how to fill government online forms, OTR registration, and photo-signature resizing rules.',
    images: ['https://sarkariresultcorner.com/og-image.jpg'],
    site: '@SarkariResultCorner',
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function ApplyOnlinePage() {
  const posts = getMergedPosts();

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': 'https://sarkariresultcorner.com/apply-online#webpage',
        url: 'https://sarkariresultcorner.com/apply-online',
        name: 'Sarkari Result Apply Online 2026: Official Portal & Online Form Guide',
        description: 'Sarkari Result Apply Online 2026 official gateway with step-by-step guidance on how to fill government online forms, OTR registration, photo-signature resizing rules, and direct links.',
        inLanguage: ['hi', 'en'],
        isPartOf: {
          '@type': 'WebSite',
          '@id': 'https://sarkariresultcorner.com/#website',
          url: 'https://sarkariresultcorner.com',
          name: 'SarkariResultCorner',
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': 'https://sarkariresultcorner.com/apply-online#breadcrumb',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://sarkariresultcorner.com',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Apply Online',
            item: 'https://sarkariresultcorner.com/apply-online',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': 'https://sarkariresultcorner.com/apply-online#faq',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'क्या 10th की Marksheet और Aadhaar Card में नाम अलग होने पर Form Reject हो जाएगा?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'हाँ, अगर आपके 10th Certificate और Aadhaar Card में नाम, पिता का नाम या Date of Birth में Spelling की गलती है, तो Document Verification (DV) के समय समस्या हो सकती है। Form भरते समय हमेशा 10th Marksheet के अनुसार ही Exact नाम भरें और Aadhaar को समय रहते अपडेट कराएं।',
            },
          },
          {
            '@type': 'Question',
            name: 'Payment कटने के बाद भी Form पर "Pending" या "Incomplete" दिखे तो क्या करें?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'बैंक से पैसा कटते ही सर्वर पर अपडेट होने में 24 से 48 घंटे का समय लग सकता है। तुरंत दोबारा Payment न करें। अपने Recruitment Portal पर जाकर "Double Verification of Payment" या "Check Transaction Status" बटन पर क्लिक करें।',
            },
          },
          {
            '@type': 'Question',
            name: 'One-Time Registration (OTR) क्या होता है और इसमें गलतियां कैसे सुधारें?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'OTR (One-Time Registration) एक केंद्रीय डिजिटल प्रोफाइल सिस्टम है जो SSC, UPSC, UPPSC और BPSC जैसे भर्ती आयोगों द्वारा उपयोग किया जाता है। गलतियां सुधारने के लिए "Edit OTR / Modify Profile" सुविधा का उपयोग करें।',
            },
          },
          {
            '@type': 'Question',
            name: 'Photo और Signature का Size मोबाइल से 20KB से 50KB के बीच कैसे सेट करें?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'सरकारी फॉर्म्स में फोटो 20KB–50KB और सिग्नेचर 10KB–20KB (JPEG/JPG फॉर्मेट) में मांगा जाता है। फोटो का बैकग्राउंड हल्का (Light/White) रखें, दोनों कान स्पष्ट दिखने चाहिए और सिग्नेचर सादे सफेद कागज पर नीले या काले पेन से करें।',
            },
          },
          {
            '@type': 'Question',
            name: 'OBC-NCL और EWS Certificate किस Financial Year का मान्य माना जाता है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'OBC Non-Creamy Layer (NCL) और EWS सर्टिफिकेट वर्तमान वित्तीय वर्ष (Financial Year) का होना चाहिए और संबंधित भर्ती नोटिफिकेशन की "Crucial Date" (आवेदन की अंतिम तिथि) से पहले का जारी होना चाहिए।',
            },
          },
          {
            '@type': 'Question',
            name: 'Admit Card पर फोटो या सिग्नेचर गायब होने पर परीक्षा केंद्र में क्या ले जाना अनिवार्य है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: '2 नवीनतम पासपोर्ट साइज फोटो (वही जो फॉर्म में अपलोड की थी), ओरिजिनल फोटो पहचान पत्र (Aadhaar/PAN), और पहचान पत्र की फोटोकॉपी लेकर परीक्षा केंद्र पर रिपोर्टिंग टाइम से 45 मिनट पहले पहुंचें और Undertaking Form भरें।',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ApplyOnlineClient allPosts={posts} />
    </>
  );
}
