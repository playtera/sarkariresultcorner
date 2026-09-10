import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdmitCardClient from './AdmitCardClient';
import { getListingPosts } from '@/lib/postsData';

export const metadata = {
  title: 'Sarkari Exam Admit Card 2026 – Download Hall Ticket & Call Letter | SarkariResultCorner',
  description: 'Download latest government exam admit card 2026, call letter, and exam city intimation slip for SSC, UPSC, Railway (RRB), Bank, and State level competitive tests.',
  keywords: 'Sarkari Admit Card 2026, Hall Ticket 2026, SSC CGL Admit Card, RRB NTPC Call Letter, Sarkari Result Admit Card',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/admit-card'
  }
};

export default function AdmitCardPage() {
  const posts = getListingPosts();
  const admitCards = posts.filter(p => p.category === 'admit-card');

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-6 max-w-7xl flex flex-col gap-8">
        <AdmitCardClient admitCards={admitCards} />
      </main>
      <Footer />
    </div>
  );
}
