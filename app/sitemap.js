import { getMergedPosts } from '@/lib/postsData';
import { validatePost } from '@/lib/contentValidator';

export const dynamic = 'force-static';

export default function sitemap() {
  const baseUrl = 'https://sarkariresultcorner.com';
  const now = new Date('2026-10-08T00:00:00Z');

  // Static primary pages for Google Search Indexing
  const staticPages = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/latest-jobs`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/admit-card`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/results`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/apply-online`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    // AdSense Mandatory Policy Pages
    {
      url: `${baseUrl}/about-us`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact-us`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/disclaimer`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  // Dynamic recruitment posts (strictly verified: valid integrity, dedicated long/direct post, not duplicate)
  const posts = getMergedPosts();
  const postPages = posts
    .filter(post => {
      if (!post.slug || post.slug === 'undefined') return false;
      if (!post.isLongPost && (post.isDirectLink || post.directUrl)) return false;
      const validation = validatePost(post, { strict: false });
      return validation.valid;
    })
    .map(post => ({
      url: `${baseUrl}/${post.slug}`,
      lastModified: new Date(post.publishedAt || post.date || now),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  return [...staticPages, ...postPages];
}
