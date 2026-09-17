import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { FileText, ChevronRight, CheckCircle2, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Terms and Conditions – SarkariResultCorner User Agreement',
  description: 'Read the terms and conditions for using SarkariResultCorner.com. Understand user rights, guidelines, and website policies.',
  keywords: 'Terms and Conditions, User Agreement, Terms of Service, SarkariResultCorner',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/terms-and-conditions'
  }
};

export default function TermsAndConditionsPage() {
  const lastUpdated = 'September 08, 2026';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Terms and Conditions – SarkariResultCorner',
    description: 'Terms and Conditions for using SarkariResultCorner website and tools.',
    url: 'https://sarkariresultcorner.com/terms-and-conditions',
    inLanguage: 'en-IN',
    isPartOf: {
      '@type': 'WebSite',
      name: 'Sarkari Result Corner',
      url: 'https://sarkariresultcorner.com'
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
          <span className="text-foreground font-semibold">Terms & Conditions</span>
        </nav>

        {/* Hero Header */}
        <header className="glass p-6 md:p-8 rounded-2xl border border-border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-info/5 pointer-events-none" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full mb-3">
              <FileText size={14} /> User Agreement
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-outfit mb-2">
              Terms and Conditions
            </h1>
            <p className="text-xs text-foreground-muted">
              Last updated: <strong>{lastUpdated}</strong>
            </p>
          </div>
        </header>

        {/* Terms Content */}
        <article className="bg-card p-6 md:p-10 rounded-2xl border border-border shadow-sm prose max-w-none text-xs text-foreground-muted space-y-6 leading-relaxed">
          
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. Agreement to Terms</h2>
            <p>
              These Terms and Conditions constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you") and <strong>SarkariResultCorner.com</strong> ("we", "us", or "our"), concerning your access to and use of the <Link href="/" className="text-primary hover:underline">https://sarkariresultcorner.com</Link> website as well as any related mobile or digital platform.
            </p>
            <p>
              By accessing the Site, you agree that you have read, understood, and agreed to be bound by all of these Terms and Conditions. If you do not agree with all of these terms, then you are prohibited from using the Site and you must discontinue use immediately.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. Intellectual Property Rights</h2>
            <p>
              Unless otherwise indicated, the Site and its proprietary features, user interface design, logo, code, and compilations are our proprietary property and are protected by copyright and intellectual property laws.
            </p>
            <p>
              Recruitment notifications, government job advertisements, official syllabi, and public board logos are the property of their respective government examination authorities (e.g. UPSC, SSC, NTA, RRB).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. User Representation & Permitted Use</h2>
            <p>
              You agree to use this website solely for personal, educational, and non-commercial purposes to seek legitimate employment notifications and exam dates. You agree not to:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Use automated tools, scrapers, or bots to overload or disrupt our infrastructure.</li>
              <li>Attempt to bypass security features or reverse-engineer client-side calculator code.</li>
              <li>Misrepresent information obtained from our site as official government orders.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. Accuracy of Information & Modifications</h2>
            <p>
              While we update the portal daily to reflect the latest government exam news, dates, and fees, exam commissions frequently issue corrigendums, postponement notices, or vacancy changes. We do not warrant that all details on our website are 100% accurate at all times, and we reserve the right to edit, modify, or remove any content without prior notice.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">5. Governing Law & Jurisdiction</h2>
            <p>
              These terms shall be governed by and defined following the laws of India. Any dispute arising in connection with these terms shall be subject to the exclusive jurisdiction of the competent courts in India.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">6. Contact Information</h2>
            <p>
              For inquiries or clarifications regarding these Terms, please write to us at:
            </p>
            <p className="font-semibold text-foreground">
              Email: <a href="mailto:support@sarkariresultcorner.com" className="text-primary hover:underline">support@sarkariresultcorner.com</a>
            </p>
          </section>

        </article>

      </main>
      <Footer />
    </div>
  );
}
