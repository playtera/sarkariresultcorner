import React from 'react';
import AdmissionSEO from '@/components/AdmissionSEO';
import AdmissionPageClient from '@/components/AdmissionPageClient';

export const metadata = {
  title: 'Admissions 2026 - Entrance Exams & College Counseling | SarkariResultCorner',
  description: 'Stay updated with the latest university admissions 2026, entrance exam notifications (CUET, JEE, NEET), and college counseling cycles at SarkariResultCorner.com.',
  keywords: 'Admission 2026, Entrance Exam, CUET 2026, University Admission, College Counseling, Entrance Result',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/admission',
  }
};

export default function AdmissionPage() {
  return <AdmissionPageClient />;
}
