import { getMergedPosts } from '@/lib/postsData';

export default function sitemap() {
  const baseUrl = 'https://sarkariresultcorner.com';
  const now = new Date();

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

  // Dynamic recruitment posts (include dedicated Long Posts, exclude standalone quick direct links)
  const posts = getMergedPosts();
  const postPages = posts
    .filter(post => post.slug && (post.isLongPost || (!post.isDirectLink && !post.directUrl)))
    .map(post => ({
      url: `${baseUrl}/${post.slug}`,
      lastModified: new Date(post.publishedAt || post.date || now),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  return [...staticPages, ...postPages];
}
