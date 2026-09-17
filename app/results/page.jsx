import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ResultsClient from './ResultsClient';
import { getListingPosts } from '@/lib/postsData';

export const metadata = {
  title: 'Sarkari Result 2026 – Check Exam Results, Merit Lists & Cutoff Marks | SarkariResultCorner',
  description: 'Check latest declared Sarkari Result 2026, competitive examination scorecards, merit lists, and category cutoffs for SSC, UPSC, Railway, Police, and Banking exams.',
  keywords: 'Sarkari Result 2026, Sarkari Exam Result, UP Police Result, SSC GD Result, UPSC Result, Cutoff Marks 2026',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/results'
  }
};

export default function ResultsPage() {
  const posts = getListingPosts();
  const results = posts.filter(p => p.category === 'result');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Sarkari Result 2026 – Check Exam Results, Merit Lists & Cutoff Marks',
    description: 'Check latest declared Sarkari Result 2026, competitive examination scorecards, merit lists, and category cutoffs for SSC, UPSC, Railway, Police, and Banking exams.',
    url: 'https://sarkariresultcorner.com/results',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://sarkariresultcorner.com'
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Results',
          item: 'https://sarkariresultcorner.com/results'
        }
      ]
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: results.slice(0, 25).map((r, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: r.title,
        url: `https://sarkariresultcorner.com/${r.slug}`
      }))
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="flex-grow container mx-auto px-4 py-6 max-w-7xl flex flex-col gap-8">
        <ResultsClient results={results} />
      </main>
      <Footer />
    </div>
  );
}
