import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BookmarkButton from '@/components/BookmarkButton';
import { getPostBySlug, getMergedPosts } from '@/lib/postsData';
import { mdxComponents } from '@/components/MDXComponents';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';

import fs from 'fs';
import path from 'path';

// Pre-render slugs at build time (include dedicated Long Posts)
export async function generateStaticParams() {
  const posts = getMergedPosts();
  const valid = posts
    .filter(post => post.slug && (post.isLongPost || (!post.isDirectLink && !post.directUrl)))
    .map(post => ({ slug: post.slug }));

  if (valid.length === 0) {
    return [{ slug: 'default' }];
  }
  return valid;
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const post = getPostBySlug(resolvedParams.slug);

  if (!post) {
    return {
      title: 'Post Not Found - SarkariResultCorner',
      description: 'The requested government recruitment update was not found.'
    };
  }

  const imageUrl = `https://sarkariresultcorner.com/images/posts/${post.slug}.webp`;
  const imageAlt = post.imageAlt || `${post.title} Notification, Online Form, Eligibility & Exam Date`;

  return {
    title: `${post.title} - SarkariResultCorner`,
    description: post.description || `${post.title} details, dates, fee structure, eligibility criteria, mock tests, and syllabus on SarkariResultCorner.com.`,
    keywords: post.keywords || `${post.title}, Govt Jobs 2026, Sarkari Naukri 2026, Latest Online Forms`,
    alternates: {
      canonical: `https://sarkariresultcorner.com/${post.slug}`
    },
    openGraph: {
      title: `${post.title} - SarkariResultCorner`,
      description: post.description || `${post.title} details, dates, eligibility criteria on SarkariResultCorner.com.`,
      url: `https://sarkariresultcorner.com/${post.slug}`,
      siteName: 'Sarkari Result Corner',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt
        }
      ],
      locale: 'en_IN',
      type: 'article'
    },
    twitter: {
      card: 'summary_large_image',
      title: `${post.title} - SarkariResultCorner`,
      description: post.description || `${post.title} details, dates, eligibility criteria on SarkariResultCorner.com.`,
      images: [imageUrl]
    }
  };
}

export default async function PostPage({ params }) {
  const resolvedParams = await params;
  const post = getPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  // If this is a direct link / short post and NOT a Long Post, redirect to /apply-online#slug
  if (!post.isLongPost && (post.isDirectLink || post.directUrl)) {
    redirect(`/apply-online#${post.slug}`);
  }

  // Check if a generated WebP banner exists for this Long Post
  const imageDiskPath = path.join(process.cwd(), 'public', 'images', 'posts', `${post.slug}.webp`);
  const hasBanner = fs.existsSync(imageDiskPath);
  const bannerUrl = `/images/posts/${post.slug}.webp`;
  const bannerAlt = post.imageAlt || `${post.title} Notification, Online Form, Eligibility & Exam Date - Sarkari Result Corner`;

  // Schema.org JobPosting structured data for Google Search & Google Images
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: post.title,
    description: post.description || post.title,
    datePosted: post.date || new Date().toISOString().split('T')[0],
    validThrough: post.lastDate ? new Date(post.lastDate).toISOString() : undefined,
    image: `https://sarkariresultcorner.com${bannerUrl}`,
    hiringOrganization: {
      '@type': 'Organization',
      name: post.department || 'Government of India',
      sameAs: post.officialWebsite || 'https://sarkariresultcorner.com'
    },
    employmentType: 'FULL_TIME',
    url: `https://sarkariresultcorner.com/${post.slug}`
  };

  // Parse FAQ questions and answers from markdown for Google FAQPage Rich Snippet Schema
  const faqMatches = [...(post.rawContent || '').matchAll(/<details>[\s\S]*?<summary>[\s\S]*?(?:<strong>)?(.*?)(?:<\/strong>)?<\/summary>[\s\S]*?<p>(.*?)<\/p>[\s\S]*?<\/details>/gi)];
  const schemaList = [jsonLd];

  if (faqMatches.length > 0) {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqMatches.map(m => ({
        '@type': 'Question',
        name: m[1].replace(/<[^>]+>/g, '').trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: m[2].replace(/<[^>]+>/g, '').trim()
        }
      }))
    };
    schemaList.push(faqSchema);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Schema.org Structured Data (JobPosting + FAQPage) */}
      {schemaList.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      {/* Header Navigation */}
      <Header />

      {/* Main Container */}
      <main className="flex-grow container mx-auto px-4 py-6 max-w-4xl flex flex-col gap-4">
        
        {/* Navigation & Bookmarking row */}
        <div className="flex items-center justify-between text-xs text-foreground-soft font-semibold py-2">
          <Link href="/" className="flex items-center gap-1 hover:text-primary transition-colors py-1">
            <ArrowLeft size={14} /> Back to Portal
          </Link>
          <BookmarkButton slug={post.slug} />
        </div>

        {/* Dynamic MDX / Markdown Rendered Body */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6 sm:p-8 relative">
          
          {/* Featured WebP Banner for Long Posts */}
          {hasBanner && (
            <div className="mb-8 overflow-hidden rounded-xl border border-border shadow-sm bg-muted">
              <img
                src={bannerUrl}
                alt={bannerAlt}
                title={post.title}
                width={1200}
                height={630}
                className="w-full h-auto object-cover rounded-xl"
                loading="eager"
              />
            </div>
          )}

          <article className="sarkari-content-area prose max-w-none text-foreground-muted">
            {post.rawContent ? (
              <MDXRemote 
                source={post.rawContent} 
                components={mdxComponents}
                options={{
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                  }
                }}
              />
            ) : (
              <div dangerouslySetInnerHTML={{ __html: post.htmlBody }} />
            )}
          </article>
        </div>

      </main>

      {/* Footer Layout */}
      <Footer />
    </div>
  );
}
