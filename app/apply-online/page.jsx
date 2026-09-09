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
            name: 'क्या 10th की Marksheet और ID Proof में नाम अलग होने पर Form Reject हो सकता है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'हाँ, यदि आपके 10th Certificate और Photo ID Proof (Aadhaar, PAN आदि) में नाम, पिता का नाम या जन्मतिथि में अंतर है, तो Document Verification (DV) के समय उम्मीदवारी निरस्त हो सकती है। हमेशा 10th Marksheet के अनुसार ही सटीक विवरण दर्ज करें और त्रुटि होने पर पहचान पत्र को अपडेट कराएं।',
            },
          },
          {
            '@type': 'Question',
            name: 'Bank से पैसे कटने के बाद भी Portal पर Status "Pending" या "Incomplete" दिखे तो क्या करें?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'सर्वर और बैंकिंग गेटवे के बीच टाइम-लैग हो सकता है। तुरंत दोबारा पेमेंट करने के बजाय आयोग के पोर्टल पर उपलब्ध "Double Verification of Payment" या "Verify Transaction Status" विकल्प का उपयोग करें और बैंक स्टेटमेंट जांचें।',
            },
          },
          {
            '@type': 'Question',
            name: 'One-Time Registration (OTR) क्या होता है और क्या यह सभी फॉर्म्स में जरूरी है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'One-Time Registration (OTR) एक केंद्रीकृत प्रोफाइल प्रणाली है जो कुछ प्रमुख भर्ती आयोगों (जैसे SSC, UPSC, राज्य लोक सेवा आयोगों) द्वारा उपयोग की जाती है। यह सभी परीक्षाओं के लिए अनिवार्य नहीं है, बल्कि केवल उन आयोगों के लिए है जिन्होंने इसे लागू किया है।',
            },
          },
          {
            '@type': 'Question',
            name: 'Photo और Signature का Size और Format कैसे निर्धारित करें?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'फोटो और सिग्नेचर का सटीक साइज, पिक्सेल डाइमेंशन और फॉर्मेट (जैसे JPG या लाइव वेबकैम सेल्फी) प्रत्येक भर्ती की आधिकारिक अधिसूचना (Notification) के अनुसार अलग-अलग हो सकता है। हमेशा भर्ती के आधिकारिक विज्ञापन के निर्देशों का पालन करें।',
            },
          },
          {
            '@type': 'Question',
            name: 'OBC-NCL, EWS या Category Certificate किस तारीख और वर्ष का मान्य माना जाता है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'आरक्षण प्रमाण पत्रों की वैधता अवधि और क्रूशियल डेट (Crucial Date) भर्ती अधिसूचना में स्पष्ट दी होती है। केंद्र व राज्य सरकारों की भर्तियों के लिए वित्तीय वर्ष और सक्षम प्राधिकारी के नियम भिन्न होते हैं, अतः अधिसूचना की कटऑफ तारीख अवश्य जांचें।',
            },
          },
          {
            '@type': 'Question',
            name: 'क्या हर भर्ती में Form Submit होने के बाद Correction Window की सुविधा मिलती है?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'नहीं, करेक्शन विंडो सभी भर्तियों में उपलब्ध नहीं होती। कुछ आयोग सीमित दिनों के लिए संशोधन का अवसर देते हैं (जिसमें निर्धारित शुल्क लग सकता है), जबकि कई आयोगों में अंतिम सबमिशन के बाद किसी भी बदलाव की अनुमति नहीं होती।',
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
