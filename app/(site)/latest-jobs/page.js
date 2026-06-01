import React from 'react';
import { connection } from 'next/server';
import LatestJobsSEO from '@/components/LatestJobsSEO';
import CategoryPageClientUI from '@/components/CategoryPageClientUI';

export const metadata = {
  title: 'Latest Government Jobs 2026 - Official Vacancy Notifications | SarkariResultCorner',
  description: 'Find all the latest government jobs, recruitment notifications, and online forms for 2026 at SarkariResultCorner.com. Accurate details on SSC, Railway, Banking, and State jobs.',
  keywords: 'Latest Jobs 2026, Sarkari Result, Sarkari Exam, Govt Jobs, Online Form 2026, Job Recruitment',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/latest-jobs',
  }
};

export default async function LatestJobsPage() {
  await connection();
  const pageTitle = 'Latest Government Jobs';

  // 1. Query active recruitment jobs from Sanity CMS directly
  let localJobs = [];
  try {
    const { client } = await import('@/lib/sanity/client');
    const { groq } = await import('next-sanity');
    
    const query = groq`*[_type == "post" && defined(slug.current) && !(_id in path('drafts.**')) && (publishedAt == null || publishedAt <= now())] {
      _id,
      title,
      "slug": slug.current,
      _createdAt,
      publishedAt,
      category,
      status
    }`;
    const sanityPosts = await client.fetch(query);
    if (sanityPosts) {
      // Helper to classify Sanity post category based on slug and title keywords
      const getSanityPostCategory = (post) => {
        const cat = (post.category || '').toLowerCase().trim();
        const slug = (post.slug || '').toLowerCase().trim();
        const title = (post.title || '').toLowerCase().trim();
        
        if (cat.includes('admit') || cat === 'admit_card' ||
            slug.includes('admit') || slug.includes('card') || slug.includes('hall') || slug.includes('ticket') ||
            title.includes('admit card') || title.includes('hall ticket') || title.includes('call letter')) {
          return 'admit-card';
        }
        
        if (cat.includes('answer') || cat === 'answer_key' ||
            slug.includes('answer') || slug.includes('key') ||
            title.includes('answer key') || title.includes('response sheet')) {
          return 'answer-key';
        }
        
        if (cat.includes('result') || slug.includes('result') || title.includes('result')) {
          return 'result';
        }
        
        return 'job';
      };

      // Filter only jobs
      localJobs = sanityPosts.filter(post => getSanityPostCategory(post) === 'job');
    }
  } catch (e) {
    console.error('[PAGE LATEST JOBS] Sanity fetch error:', e);
  }

  // 2. Format manual Sanity jobs
  const mergedItems = [];
  localJobs.forEach(job => {
    mergedItems.push({
      title: job.title,
      link: `/${job.slug}`,
      lastDate: 'Active Application',
      isNew: true
    });
  });

  return (
    <CategoryPageClientUI 
      pageTitle={pageTitle} 
      subtitle="SarkariResultCorner par Sanity ke verified jobs aur real-time notifications search karein." 
      items={mergedItems} 
      seoContent={<LatestJobsSEO />} 
    />
  );
}
