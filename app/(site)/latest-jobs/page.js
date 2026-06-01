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
      status,
      startDate,
      lastDate,
      states,
      qualifications,
      toolkitJson,
      rawPostJson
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

  function parseToolkitData(post) {
    let startDate = post.startDate || null;
    let lastDate = post.lastDate || null;
    let states = post.states || [];
    let qualifications = post.qualifications || [];
    
    if (post.rawPostJson) {
      try {
        const data = JSON.parse(post.rawPostJson.trim());
        if (data.toolkit) {
          if (data.toolkit.startDate) startDate = data.toolkit.startDate;
          if (data.toolkit.lastDate) lastDate = data.toolkit.lastDate;
          if (data.toolkit.states && Array.isArray(data.toolkit.states)) states = data.toolkit.states;
          if (data.toolkit.qualifications && Array.isArray(data.toolkit.qualifications)) qualifications = data.toolkit.qualifications;
        }
      } catch (e) {
        const text = post.rawPostJson || "";
        const startMatch = text.match(/startDate["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i) || text.match(/start\s*date["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i);
        if (startMatch) startDate = startMatch[1];
        
        const lastMatch = text.match(/lastDate["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i) || text.match(/last\s*date["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i);
        if (lastMatch) lastDate = lastMatch[1];
      }
    }
    return { startDate, lastDate, states, qualifications };
  }

  // 2. Format manual Sanity jobs
  const mergedItems = [];
  localJobs.forEach(job => {
    let isPending = job.status === 'pending';
    if (job.rawPostJson) {
      try {
        const parsed = JSON.parse(job.rawPostJson.trim());
        if (parsed.postName) job.title = parsed.postName;
        if (parsed.status === 'pending' || parsed.status === 'coming_soon' || parsed.status === 'update_later') {
          isPending = true;
        }
      } catch (e) {}
    }

    const toolkit = parseToolkitData(job);
    
    let displayStartDate = "";
    if (toolkit.startDate) {
      const start = new Date(toolkit.startDate);
      displayStartDate = start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    }
    
    let displayLastDate = "";
    let isClosed = false;
    if (toolkit.lastDate) {
      const today = new Date();
      today.setHours(0,0,0,0);
      const limitDate = new Date(toolkit.lastDate);
      limitDate.setHours(0,0,0,0);
      
      const formattedLimitDate = limitDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      if (today > limitDate) {
        displayLastDate = `${formattedLimitDate} (Closed)`;
        isClosed = true;
      } else {
        const diffTime = Math.abs(limitDate - today);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        displayLastDate = `${formattedLimitDate} (${diffDays} din baqi)`;
      }
    } else {
      displayLastDate = "Active Application";
    }

    const createdAt = job._createdAt ? new Date(job._createdAt) : null;
    let calculatedIsNew = false;
    if (createdAt) {
      const diffTime = Math.abs(new Date() - createdAt);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      calculatedIsNew = diffDays <= 7;
    }

    mergedItems.push({
      title: job.title,
      link: `/${job.slug}`,
      _createdAt: job._createdAt,
      date: displayStartDate || null,
      lastDate: displayLastDate,
      isClosed: isClosed,
      isPending: isPending,
      states: toolkit.states || [],
      qualifications: toolkit.qualifications || [],
      isNew: calculatedIsNew && !isClosed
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
