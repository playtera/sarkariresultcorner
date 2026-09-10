import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JobsClient from './JobsClient';
import { getListingPosts } from '@/lib/postsData';

export const metadata = {
  title: 'Latest Govt Jobs 2026 – Online Forms, Sarkari Naukri Notifications | SarkariResultCorner',
  description: 'Find all latest government jobs, online application forms, and Sarkari Naukri 2026 notifications for SSC, UPSC, Railway, Banking, Police, and State PSC recruitments.',
  keywords: 'Latest Govt Jobs 2026, Sarkari Naukri 2026, Online Form 2026, SSC CHSL, UPSC, RRB, IBPS, Sarkari Result Jobs',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/latest-jobs'
  }
};

export default function LatestJobsPage() {
  const posts = getListingPosts();
  const jobs = posts.filter(p => p.category === 'job');

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-6 max-w-7xl flex flex-col gap-8">
        <JobsClient jobs={jobs} />
      </main>
      <Footer />
    </div>
  );
}
