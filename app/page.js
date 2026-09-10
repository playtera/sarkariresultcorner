import React from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SearchAndGrid from '@/components/SearchAndGrid';
import { getListingPosts } from '@/lib/postsData';
import { ShieldCheck, Users, Zap, Award } from 'lucide-react';

const AgeCalculator = dynamic(() => import('@/components/AgeCalculator'), {
  ssr: true,
  loading: () => <div className="h-64 rounded-2xl bg-card border border-border animate-pulse" />
});

const ImageResizer = dynamic(() => import('@/components/ImageResizer'), {
  ssr: true,
  loading: () => <div className="h-64 rounded-2xl bg-card border border-border animate-pulse" />
});

export default function HomePage() {
  const posts = getListingPosts();

  // Create ticker alerts dynamically from actual job titles
  const tickerItems = posts
    .slice(0, 5)
    .map(post => {
      let icon = '🔥';
      if (post.category === 'result') icon = '🟢';
      if (post.category === 'admit-card') icon = '🪪';
      if (post.category === 'answer-key') icon = '🔑';
      return `${icon} ${post.title}`;
    });

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* 1. Header Navigation */}
      <Header tickerItems={tickerItems} />

      {/* 2. Main content container */}
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col gap-12">
        
        {/* HERO AREA (Optimized for LCP and visual hierarchy) */}
        <section className="lcp-hero relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-info/5 pointer-events-none" />
          <h1 className="lcp-title font-outfit">
            Sarkari Result 2026
          </h1>
          <h2 className="sr-only">SarkariResultCorner - Latest Govt Jobs, Admit Card, Answer Key & Online Form 2026</h2>
          <p className="lcp-subtitle text-foreground-muted max-w-2xl mx-auto mb-6">
            Welcome to India's most modern & trusted portal for <strong>Sarkari Naukri</strong>, <strong>Latest Govt Jobs</strong>, <strong>Admit Cards</strong>, <strong>Results</strong>, and <strong>Answer Keys</strong>. Get 100% verified updates directly from official departments.
          </p>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 w-full max-w-3xl select-none">
            <div className="p-4 rounded-xl border border-border bg-card/40 flex flex-col items-center">
              <ShieldCheck className="text-success mb-1" size={20} />
              <span className="text-lg font-bold font-outfit text-foreground">100%</span>
              <span className="text-[10px] text-foreground-muted font-semibold uppercase tracking-wider">Verified Info</span>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card/40 flex flex-col items-center">
              <Users className="text-primary mb-1" size={20} />
              <span className="text-lg font-bold font-outfit text-foreground">10L+</span>
              <span className="text-[10px] text-foreground-muted font-semibold uppercase tracking-wider">Monthly Users</span>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card/40 flex flex-col items-center">
              <Zap className="text-warning mb-1" size={20} />
              <span className="text-lg font-bold font-outfit text-foreground">Instant</span>
              <span className="text-[10px] text-foreground-muted font-semibold uppercase tracking-wider">Mobile Alerts</span>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card/40 flex flex-col items-center">
              <Award className="text-info mb-1" size={20} />
              <span className="text-lg font-bold font-outfit text-foreground">Free</span>
              <span className="text-[10px] text-foreground-muted font-semibold uppercase tracking-wider">Calculator Tools</span>
            </div>
          </div>
        </section>

        {/* 3. SEARCH & GRID OF ACTIVE RECRUITMENTS */}
        <SearchAndGrid initialPosts={posts} />

        {/* 4. SIDE-BY-SIDE INTERACTIVE TOOLS FOR STUDENT STICKINESS */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 my-4 content-auto" id="tools">
          <AgeCalculator />
          <ImageResizer />
        </section>

        {/* 5. SEO RICH TEXT PARAGRAPHS FOR SEARCH ENGINE RANKING */}
        <section className="bg-card p-8 rounded-2xl border border-border shadow-sm select-none content-auto">
          <h2 className="text-xl font-bold text-foreground mb-4">Sarkari Result Corner: The Premium Choice for Aspirants</h2>
          <div className="prose max-w-none text-sm text-foreground-muted space-y-4 leading-relaxed">
            <p>
              In India, securing a government job (<strong>Sarkari Naukri</strong>) is a dream for millions. To achieve this, students need timely, accurate, and structured notifications about various recruitments. Traditional portals like <em>Sarkari Result</em>, <em>Result Bharat</em>, or <em>Rojgar Result</em> have served students for years, but their cluttered layouts, excessive ads, and lack of mobile accessibility make navigation painful.
            </p>
            <p>
              <strong>SarkariResultCorner.com</strong> solves this by redesigning the entire experience. We offer a clean, glassmorphic dark-mode interface that doesn't strain your eyes during late-night study sessions. Our portal uses lightning-fast client-side caching to load results and admit cards instantaneously, saving precious bandwidth.
            </p>
            <h3 className="text-base font-bold text-foreground mt-6">How to use SarkariResultCorner tools?</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Sarkari Result Age Calculator:</strong> Enter your Date of Birth and the target reference date specified in the official notification (e.g. 01 July 2026) to calculate your exact age down to days.
              </li>
              <li>
                <strong>Passport Photo & Signature Resizer:</strong> Drop your image, specify the maximum size allowed (such as 20KB or 50KB) and download the perfectly compressed JPG instantly. It operates purely client-side to ensure candidate security.
              </li>
              <li>
                <strong>Saved Timelines (Bookmarks):</strong> Star any recruitment card, and it will be saved in your browser local storage. You can view all saved jobs and their deadline dates in a dedicated drawer.
              </li>
            </ul>
          </div>
        </section>

        {/* 6. DETAILED FAQ WITH ANCHORS */}
        <section className="faq-section bg-card p-8 rounded-2xl border border-border shadow-sm select-none content-auto" id="faq">
          <h2 className="text-xl font-bold text-foreground mb-6">Frequently Asked Questions (FAQ)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="p-4 rounded-xl border border-border bg-card-light/40">
              <h3 className="text-sm font-bold text-primary mb-2">Q. What is Sarkari Result?</h3>
              <p className="text-xs text-foreground-muted leading-relaxed">
                Sarkari Result is a generic term referring to information about central and state government exam results, admit cards, notifications, and application forms. SarkariResultCorner compiles these officially.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card-light/40">
              <h3 className="text-sm font-bold text-primary mb-2">Q. How can I download my Exam Admit Card?</h3>
              <p className="text-xs text-foreground-muted leading-relaxed">
                Visit the "Admit Cards" column on our homepage, select your active recruitment, and click the direct download link. You will need your Registration Number and Password (DOB).
              </p>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card-light/40">
              <h3 className="text-sm font-bold text-primary mb-2">Q. Are the resizer and calculator tools free to use?</h3>
              <p className="text-xs text-foreground-muted leading-relaxed">
                Yes! All utility tools on SarkariResultCorner.com are 100% free and client-side (they process files inside your browser, meaning your photos never upload to our servers, keeping them completely secure).
              </p>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card-light/40">
              <h3 className="text-sm font-bold text-primary mb-2">Q. How do I get instant notifications on WhatsApp or Telegram?</h3>
              <p className="text-xs text-foreground-muted leading-relaxed">
                Click the "Join Telegram Alert Channel" button in our footer to subscribe to our live channel. We broadcast alerts immediately when a result is declared or an admit card goes online.
              </p>
            </div>

          </div>
        </section>

      </main>

      {/* 7. Footer Layout */}
      <Footer />

    </div>
  );
}
