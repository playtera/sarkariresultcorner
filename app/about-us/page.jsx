import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ShieldCheck, Target, Users, Zap, Award, ChevronRight, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'About Us – India\'s Trusted Govt Exam & Job Portal | SarkariResultCorner',
  description: 'Learn about SarkariResultCorner, our mission to provide 100% verified government job alerts, admit cards, results, and free student utility tools.',
  keywords: 'About SarkariResultCorner, Govt Job Alerts, Sarkari Result Portal, Indian Aspirants',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/about-us'
  }
};

export default function AboutUsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Us – SarkariResultCorner',
    description: 'Learn about SarkariResultCorner, our mission to provide 100% verified government job alerts, admit cards, results, and free student utility tools.',
    url: 'https://sarkariresultcorner.com/about-us',
    mainEntity: {
      '@type': 'Organization',
      name: 'Sarkari Result Corner',
      url: 'https://sarkariresultcorner.com',
      logo: 'https://sarkariresultcorner.com/icon.svg',
      sameAs: [
        'https://t.me/sarkariresultcorner'
      ]
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl flex flex-col gap-8 select-none">
        
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-foreground-soft">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight size={12} />
          <span className="text-foreground font-semibold">About Us</span>
        </nav>

        {/* Hero Section */}
        <section className="glass p-6 md:p-10 rounded-2xl border border-border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-info/5 pointer-events-none" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full mb-3">
              <Users size={14} /> Who We Are
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-outfit mb-3">
              About SarkariResultCorner.com
            </h1>
            <p className="text-sm md:text-base text-foreground-muted leading-relaxed">
              <strong>SarkariResultCorner.com</strong> is a dedicated, fast-loading educational informational portal built to empower Indian students and competitive job aspirants with 100% verified, timely, and organized updates on <strong>Sarkari Naukri (Government Jobs)</strong>, <strong>Admit Cards</strong>, <strong>Exam Results</strong>, <strong>Answer Keys</strong>, and <strong>Syllabus</strong>.
            </p>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-border bg-card shadow-sm flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Target size={22} />
            </div>
            <h2 className="text-lg font-bold text-foreground">Our Mission</h2>
            <p className="text-xs text-foreground-muted leading-relaxed">
              Millions of aspirants prepare for exams like UPSC, SSC, Railway (RRB), Banking (IBPS/SBI), Defence, and State PSCs. Traditional portals are filled with intrusive pop-up ads, fake links, and confusing layouts. Our mission is to provide a <strong>clean, modern, mobile-first, and glassmorphic platform</strong> where aspirants get genuine recruitment details within seconds without distraction.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-card shadow-sm flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center font-bold">
              <ShieldCheck size={22} />
            </div>
            <h2 className="text-lg font-bold text-foreground">100% Verification Process</h2>
            <p className="text-xs text-foreground-muted leading-relaxed">
              Every job update, result notification, or admit card link published on SarkariResultCorner is strictly verified from <strong>official government gazettes and departmental websites</strong> (such as ssc.gov.in, upsc.gov.in, indianrailways.gov.in, etc.). We cross-verify qualification criteria, application fees, age limits, and deadlines before publishing.
            </p>
          </div>
        </section>

        {/* What We Offer */}
        <section className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm flex flex-col gap-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Award className="text-primary" size={20} /> What We Offer to Aspirants
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-card-light border border-border/60">
              <CheckCircle2 size={16} className="text-success mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-foreground mb-0.5">Categorized Live Job Feeds</h3>
                <p className="text-[11px] text-foreground-muted">Live, Latest Released, and Expiring Soon jobs separated clearly so you never miss an application deadline.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-card-light border border-border/60">
              <CheckCircle2 size={16} className="text-success mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-foreground mb-0.5">Instant Admit Card & Results</h3>
                <p className="text-[11px] text-foreground-muted">Direct server download links to scorecards, merit lists, cutoff sheets, and CBT hall tickets.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-card-light border border-border/60">
              <CheckCircle2 size={16} className="text-success mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-foreground mb-0.5">Client-Side Student Utilities</h3>
                <p className="text-[11px] text-foreground-muted">Free Age Calculator and Photo/Signature Resizer that process files locally inside your browser for total candidate data privacy.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-card-light border border-border/60">
              <CheckCircle2 size={16} className="text-success mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-foreground mb-0.5">Direct Telegram & WhatsApp Alerts</h3>
                <p className="text-[11px] text-foreground-muted">Instant push broadcast alerts when important notices, answer keys, or result declarations go live.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Transparency & Disclaimer Box */}
        <section className="bg-card-light p-6 rounded-2xl border border-border flex flex-col gap-2">
          <h2 className="text-sm font-bold text-warning flex items-center gap-1.5">
            <Zap size={16} /> Important Non-Government Affiliation Notice
          </h2>
          <p className="text-xs text-foreground-muted leading-relaxed">
            SarkariResultCorner.com is an independent educational news and notification compilation service. We are not associated, affiliated, endorsed by, or in any way officially connected with the Government of India or any State Government department. All trade names, trademarks, and logos belong to their respective government boards.
          </p>
        </section>

      </main>
      <Footer />
    </div>
  );
}
