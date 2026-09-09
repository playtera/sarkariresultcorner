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
    'Sarkari form photo signature size 20kb 50kb',
    'OTR Registration process',
    'Sarkari Result direct apply links',
    'Admit card download portal',
    'Government job online application guide'
  ],
  alternates: {
    canonical: 'https://sarkariresultcorner.com/apply-online',
  },
  openGraph: {
    title: 'Sarkari Result Apply Online 2026: Official Portal & Online Form Guide',
    description: 'Instant official links, step-by-step online form guidance, document resizing rules, and payment failure solutions.',
    url: 'https://sarkariresultcorner.com/apply-online',
    siteName: 'SarkariResultCorner.com',
    type: 'website',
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

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Sarkari Online Form me Photo aur Signature ka size kitna hona chahiye?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Adhiktam Sarkari recruitments (jaise SSC, UPSC, Railway, State PSC) me Passport Size Photo ka size 20 KB se 50 KB ke beech aur Signature ka size 10 KB se 20 KB ke beech JPEG/JPG format me manga jata hai. Photo ka background white ya light hona chahiye aur dono kaan saaf dikhne chahiye.',
        },
      },
      {
        '@type': 'Question',
        name: 'Payment katne ke baad bhi form par "Pending" ya "Incomplete" dikhe toh kya karein?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Agar aapke bank khate se paise kat chuke hain lekin form par payment pending dikha raha hai, toh turant dobara payment na karein. Bank aur recruitment portal ke beech reconciliation me 24 se 48 ghante lag sakte hain. Double payment se bachne ke liye 24 ghante wait karein aur transaction status check karein.',
        },
      },
      {
        '@type': 'Question',
        name: 'One-Time Registration (OTR) kya hota hai aur ye kyun zaruri hai?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'OTR (One-Time Registration) ek digital candidate profile system hai jo SSC, UPSC, UPPSC, BPSC aadi aayogo dwara lagoo kiya gaya hai. Isme candidate ko apni basic details, 10th marksheet, category aur photo ek baar register karni hoti hai, jisse har naye form me dobara details bharne ki zarurat nahi padti.',
        },
      },
      {
        '@type': 'Question',
        name: 'OBC-NCL aur EWS Certificate kis financial year ka valid hona chahiye?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'OBC Non-Creamy Layer (NCL) aur EWS certificate hamesha current financial year ka hona chahiye aur notification ki last date (crucial date) se pehle bana hona chahiye. Purana certificate verification ke time reject ho sakta hai.',
        },
      },
      {
        '@type': 'Question',
        name: 'Form submit hone ke baad galti theek karne ke liye Correction Window kab khulti hai?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Aam taur par registration ki last date samapt hone ke 2 se 4 din baad official Correction/Edit Window kholi jati hai jo 2 se 5 din tak active rehti hai. Isme minor correction charges (jaise ₹200 se ₹500) dekar details modify ki ja sakti hain.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <ApplyOnlineClient allPosts={posts} />
    </>
  );
}
