import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ShieldAlert, ChevronRight, AlertTriangle, ExternalLink, Info } from 'lucide-react';

export const metadata = {
  title: 'Disclaimer – SarkariResultCorner (Non-Government Entity Declaration)',
  description: 'Official legal disclaimer for SarkariResultCorner. We are an independent educational alert portal and not affiliated with any government department.',
  keywords: 'Disclaimer, SarkariResultCorner, Non-Government Entity, Official Verification',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/disclaimer'
  }
};

export default function DisclaimerPage() {
  const lastUpdated = 'September 08, 2026';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Disclaimer – SarkariResultCorner',
    description: 'Disclaimer and non-government entity declaration for SarkariResultCorner.',
    url: 'https://sarkariresultcorner.com/disclaimer',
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
          <span className="text-foreground font-semibold">Disclaimer</span>
        </nav>

        {/* Hero Header */}
        <header className="glass p-6 md:p-8 rounded-2xl border border-border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-warning/5 via-transparent to-primary/5 pointer-events-none" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-warning/10 text-warning text-xs font-bold px-3 py-1 rounded-full mb-3">
              <ShieldAlert size={14} /> Legal Notice & Disclaimer
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-outfit mb-2">
              Disclaimer for SarkariResultCorner.com
            </h1>
            <p className="text-xs text-foreground-muted">
              Last updated: <strong>{lastUpdated}</strong>
            </p>
          </div>
        </header>

        {/* Disclaimer Content */}
        <article className="bg-card p-6 md:p-10 rounded-2xl border border-border shadow-sm prose max-w-none text-xs text-foreground-muted space-y-6 leading-relaxed">
          
          {/* Important Notice Alert Box */}
          <div className="p-4 rounded-xl border border-warning/30 bg-warning/5 flex items-start gap-3">
            <AlertTriangle className="text-warning mt-0.5 flex-shrink-0" size={18} />
            <div className="text-xs text-foreground leading-relaxed">
              <strong>Non-Government Entity Declaration:</strong> SarkariResultCorner.com is <strong>NOT</strong> associated, affiliated, authorized, endorsed by, or in any way officially connected with the Government of India, any State Government, or any recruitment commission (such as UPSC, SSC, NTA, IBPS, or State PSCs).
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. Informational Purposes Only</h2>
            <p>
              All information provided on <strong>SarkariResultCorner.com</strong> is published in good faith and for general educational information purposes only. While we strive to keep information up-to-date and accurate, we make no representations or warranties of any kind, express or implied, about the completeness, reliability, or suitability of notifications, eligibility criteria, examination dates, or vacancy figures.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. Candidate Responsibility to Verify Officially</h2>
            <p>
              Candidates and aspirants are strictly advised to <strong>cross-verify all recruitment details, application fee amounts, eligibility terms, and exam dates on the respective official government portals</strong> (e.g. ssc.gov.in, upsc.gov.in, upsconline.nic.in, etc.) or in the official published Gazette notifications before submitting any application form or fee payment.
            </p>
            <p>
              SarkariResultCorner will not be liable for any losses and/or damages in connection with the use of our website or reliance on any information contained herein.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. External Links Disclaimer</h2>
            <p>
              From our website, you can visit other external websites by following hyperlinks to such external sites (e.g., official application links, notification PDF links, and department websites). While we strive to provide only quality links to useful and ethical websites, we have no control over the content, availability, and nature of these external sites.
            </p>
            <p>
              These links to external websites do not imply a recommendation for all the content found on these sites. Site owners and content may change without notice and may occur before we have the opportunity to remove a link that may have become outdated or inactive.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. No Financial Transactions</h2>
            <p>
              SarkariResultCorner <strong>never asks for any application fees, examination fees, bank details, OTPs, or passwords</strong> from candidates. All examination fees must only be paid through the official portals designated by the respective government exam authorities.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">5. Errors and Omissions</h2>
            <p>
              Despite careful editorial review, human errors or typographical mistakes may inadvertently occur. If you notice any discrepancy or factual error in our posts, please bring it to our attention at <a href="mailto:support@sarkariresultcorner.com" className="text-primary hover:underline">support@sarkariresultcorner.com</a> so we can rectify it promptly.
            </p>
          </section>

        </article>

      </main>
      <Footer />
    </div>
  );
}
