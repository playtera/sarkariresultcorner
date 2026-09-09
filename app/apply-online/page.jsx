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
            name: 'क्या 10th Marksheet और ID Proof में Name अलग होने पर Form Reject हो सकता है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'हाँ, अगर आपके 10th (Matriculation) Certificate और Photo ID Proof (Aadhaar Card, PAN Card या Voter ID) में Name, Father Name या Date of Birth में mismatch है, तो Document Verification (DV) के time candidate को reject किया जा सकता है। Form भरते समय हमेशा 10th Marksheet के exact details ही fill करें।',
            },
          },
          {
            '@type': 'Question',
            name: 'Bank से पैसे कटने के बाद भी Portal पर Status "Pending" दिखे तो क्या करें?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'यह server और banking gateway के बीच normal time-lag हो सकता है। तुरंत panic करके duplicate payment न करें। Portal पर login करके "Double Verification of Payment" या "Check Transaction Status" option का use करें और bank statement check करें।',
            },
          },
          {
            '@type': 'Question',
            name: 'One-Time Registration (OTR) क्या होता है और क्या यह सभी Forms में जरूरी है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'One-Time Registration (OTR) एक centralized candidate profile system है जो कुछ प्रमुख recruitment commissions (जैसे SSC, UPSC, State PSCs) द्वारा use किया जाता है। यह सभी exams के लिए mandatory नहीं है, बल्कि केवल specific boards में ही लागू होता है।',
            },
          },
          {
            '@type': 'Question',
            name: 'Photo और Signature का Size और Format कैसे set करें?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Photo और Signature का exact file size (KB), pixel dimensions और format (JPG/JPEG या Live Webcam capture) हर recruitment board की Official Notification के अनुसार अलग-अलग हो सकता है। हमेशा official notification के guidelines follow करें।',
            },
          },
          {
            '@type': 'Question',
            name: 'OBC-NCL, EWS या Category Certificate किस Financial Year का valid माना जाता है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Reservation certificates की validity period और Crucial Cut-off Date recruitment notification में clearly mention होती है। Central Government jobs में Central OBC List और current Financial Year का certificate जरूरी होता है।',
            },
          },
          {
            '@type': 'Question',
            name: 'क्या हर Sarkari Job में Form Submit होने के बाद Correction Window मिलती है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'नहीं, Correction Window हर recruitment में available नहीं होती। कुछ commissions application deadline खत्म होने के बाद 2 से 5 days के लिए Edit/Correction portal open करते हैं, जबकि कई boards में final submit के बाद modification allow नहीं होता।',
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
