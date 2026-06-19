import { getLocalPosts } from '@/lib/posts';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function sitemap() {
  // Fetch all live posts from local JSON files
  let posts = [];
  try {
    posts = getLocalPosts();
  } catch (e) {
    console.error('[SITEMAP] Failed to fetch local posts:', e.message);
  }

  const postEntries = posts.map((post) => ({
    url: `https://sarkariresultcorner.com/${post.slug}`,
    lastModified: post._updatedAt ? new Date(post._updatedAt) : post.publishedAt ? new Date(post.publishedAt) : post._createdAt ? new Date(post._createdAt) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const corePages = [
    {
      url: 'https://sarkariresultcorner.com',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: 'https://sarkariresultcorner.com/latest-jobs',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: 'https://sarkariresultcorner.com/sarkari-result-2026',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: 'https://sarkariresultcorner.com/admit-cards',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: 'https://sarkariresultcorner.com/answer-key',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: 'https://sarkariresultcorner.com/admission',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: 'https://sarkariresultcorner.com/sarkari-rank-predictor',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: 'https://sarkariresultcorner.com/about',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: 'https://sarkariresultcorner.com/contact',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: 'https://sarkariresultcorner.com/privacy-policy',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: 'https://sarkariresultcorner.com/terms-and-conditions',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: 'https://sarkariresultcorner.com/disclaimer',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  return [...corePages, ...postEntries];
}
