import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BookmarkButton from '@/components/BookmarkButton';
import PostScrollManager from '@/components/PostScrollManager';
import { getPostBySlug, getMergedPosts } from '@/lib/postsData';
import { validatePost } from '@/lib/contentValidator';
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
    .filter(post => {
      if (!post.slug || post.slug === 'undefined') return false;
      if (!post.isLongPost && (post.isDirectLink || post.directUrl)) return false;
      const val = validatePost(post, { strict: false });
      return val.valid;
    })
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

  // Canonical redirect for duplicate or superseded posts
  if (post.isDuplicate && post.canonicalDestination) {
    redirect(post.canonicalDestination);
  }

  // Content integrity validation check
  const validation = validatePost(post, { strict: false });
  if (!validation.valid) {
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

  // Fetch latest long posts for contextual internal linking (SEO crawl graph)
  const recentPosts = getMergedPosts()
    .filter(p => p.slug !== post.slug && p.isLongPost)
    .slice(0, 4);

/**
 * Determines whether a post satisfies all requirements for Schema.org JobPosting.
 * Strict conditions:
 * - Must be an active job vacancy (category === 'job')
 * - Title/slug must not indicate a result, admit card, answer key, admission, syllabus
 * - Department/Organization and Title must be valid
 * - Application deadline (validThrough) must be present and not expired
 */
function shouldGenerateJobPosting(post) {
  if (!post || !post.title) return false;
  
  // 1. Category must strictly be 'job'
  if (post.category !== 'job') return false;

  // 2. Reject if title or slug indicates result, admit card, answer key, admission, syllabus, cutoff
  const titleAndSlug = `${post.slug || ''} ${post.title || ''}`.toLowerCase();
  const nonJobKeywords = [
    'result', 'merit', 'score-card', 'score card', 'marks',
    'admit', 'hall-ticket', 'hall ticket', 'call-letter', 'call letter', 'exam-city', 'exam city', 'intimation',
    'answer-key', 'answer key', 'objection',
    'syllabus', 'exam-pattern', 'exam pattern',
    'admission', 'counselling', 'counseling'
  ];
  if (nonJobKeywords.some(kw => titleAndSlug.includes(kw))) {
    return false;
  }

  // 3. Organization and Title must be known
  if (!post.department || !post.title) return false;

  // 4. Must have a valid lastDate and deadline must not be expired
  if (!post.lastDate) return false;
  const parsedDeadline = new Date(post.lastDate);
  if (isNaN(parsedDeadline.getTime())) return false;
  
  // Exclude expired jobs (relative to build reference date to ensure static prerendering)
  const REFERENCE_NOW = new Date('2026-10-08T00:00:00Z').getTime();
  if (parsedDeadline.getTime() < REFERENCE_NOW - (24 * 60 * 60 * 1000)) {
    return false;
  }

  return true;
}

  // Safe date parsing for validThrough
  let validThrough = undefined;
  if (post.lastDate) {
    try {
      const parsedD = new Date(post.lastDate);
      if (!isNaN(parsedD.getTime())) {
        parsedD.setHours(23, 59, 59, 0);
        validThrough = parsedD.toISOString();
      }
    } catch (e) {}
  }

  // Extract salary range for Schema.org baseSalary
  let baseSalary = undefined;
  const salaryMatch = (post.rawContent || '').match(/₹\s*([0-9,]{4,12})\s*(?:-|to)\s*₹?\s*([0-9,]{4,12})/i);
  if (salaryMatch) {
    const minVal = parseInt(salaryMatch[1].replace(/,/g, ''), 10);
    const maxVal = parseInt(salaryMatch[2].replace(/,/g, ''), 10);
    if (!isNaN(minVal) && !isNaN(maxVal) && minVal > 0) {
      baseSalary = {
        '@type': 'MonetaryAmount',
        currency: 'INR',
        value: {
          '@type': 'QuantitativeValue',
          minValue: minVal,
          maxValue: maxVal,
          unitText: 'MONTH'
        }
      };
    }
  }

  const schemaList = [];

  if (shouldGenerateJobPosting(post)) {
    // Compliant Schema.org JobPosting for active vacancies
    schemaList.push({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: post.title,
      description: post.description || post.title,
      datePosted: post.date ? (new Date(post.date).toISOString().split('T')[0]) : '2026-09-01',
      ...(validThrough ? { validThrough } : {}),
      image: hasBanner ? `https://sarkariresultcorner.com${bannerUrl}` : undefined,
      hiringOrganization: {
        '@type': 'Organization',
        name: post.department || 'Government of India',
        sameAs: post.officialWebsite || 'https://sarkariresultcorner.com'
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: post.jobLocation || 'All India',
          addressRegion: post.jobLocation || 'All India',
          addressCountry: 'IN'
        }
      },
      applicantLocationRequirements: {
        '@type': 'Country',
        name: 'India'
      },
      employmentType: 'FULL_TIME',
      directApply: true,
      url: `https://sarkariresultcorner.com/${post.slug}`,
      ...(baseSalary ? { baseSalary } : {})
    });
  } else {
    // Compliant Schema.org Article for Result, Admit Card, Answer Key, Admission, or Expired post
    schemaList.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.description || post.title,
      image: hasBanner ? `https://sarkariresultcorner.com${bannerUrl}` : undefined,
      datePublished: post.date ? (new Date(post.date).toISOString()) : '2026-09-01T00:00:00.000Z',
      dateModified: post.updatedAt ? (new Date(post.updatedAt).toISOString()) : (post.date ? new Date(post.date).toISOString() : undefined),
      author: {
        '@type': 'Organization',
        name: 'Sarkari Result Corner',
        url: 'https://sarkariresultcorner.com'
      },
      publisher: {
        '@type': 'Organization',
        name: 'Sarkari Result Corner',
        url: 'https://sarkariresultcorner.com',
        logo: {
          '@type': 'ImageObject',
          url: 'https://sarkariresultcorner.com/og-image.jpg'
        }
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `https://sarkariresultcorner.com/${post.slug}`
      }
    });
  }

  // BreadcrumbList structured data for all post pages
  const catName = post.category === 'result' ? 'Results' : (post.category === 'admit-card' ? 'Admit Card' : 'Latest Jobs');
  const catPath = post.category === 'result' ? '/results' : (post.category === 'admit-card' ? '/admit-card' : '/latest-jobs');
  schemaList.push({
    '@context': 'https://schema.org',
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
        name: catName,
        item: `https://sarkariresultcorner.com${catPath}`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `https://sarkariresultcorner.com/${post.slug}`
      }
    ]
  });

  // Parse FAQ questions and answers from markdown for Google FAQPage Rich Snippet Schema
  const faqMatches = [...(post.rawContent || '').matchAll(/<details>[\s\S]*?<summary>[\s\S]*?(?:<strong>)?(.*?)(?:<\/strong>)?<\/summary>[\s\S]*?<p>(.*?)<\/p>[\s\S]*?<\/details>/gi)];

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

          <PostScrollManager />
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

        {/* Internal Linking: Related & Latest Recruitments (SEO Crawl Connectivity) */}
        {recentPosts.length > 0 && (
          <section className="bg-card rounded-2xl border border-border shadow-sm p-6 my-6">
            <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
              <span className="text-primary font-black">🔥</span> Latest Government Recruitments 2026
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recentPosts.map(rp => (
                <Link
                  key={rp.slug}
                  href={`/${rp.slug}`}
                  className="p-3.5 rounded-xl border border-border/60 hover:border-primary/40 bg-card-light hover:bg-card transition-all flex flex-col justify-between group"
                >
                  <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                    {rp.title}
                  </span>
                  <span className="text-[10px] text-primary font-semibold mt-2 uppercase tracking-wider">
                    {rp.category} • Read Details →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

      </main>

      {/* Footer Layout */}
      <Footer />
    </div>
  );
}
