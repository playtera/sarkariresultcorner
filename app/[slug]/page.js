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

// Pre-render slugs at build time (exclude direct links without dedicated pages)
export async function generateStaticParams() {
  const posts = getMergedPosts();
  const valid = posts
    .filter(post => post.slug && !post.isDirectLink && !post.directUrl)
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

  return {
    title: `${post.title} - SarkariResultCorner`,
    description: post.description || `${post.title} details, dates, fee structure, eligibility criteria, mock tests, and syllabus on SarkariResultCorner.com.`,
    keywords: post.keywords || `${post.title}, Govt Jobs 2026, Sarkari Naukri 2026, Latest Online Forms`,
    alternates: {
      canonical: `https://sarkariresultcorner.com/${post.slug}`
    }
  };
}

export default async function PostPage({ params }) {
  const resolvedParams = await params;
  const post = getPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  // If this is a direct link / short post, redirect to /apply-online#slug
  if (post.isDirectLink || post.directUrl) {
    redirect(`/apply-online#${post.slug}`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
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
