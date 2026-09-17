import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ShieldCheck, ChevronRight, Lock, Eye, Cookie, FileCheck } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy – SarkariResultCorner (AdSense & GDPR Compliant)',
  description: 'Read the official Privacy Policy for SarkariResultCorner. Learn how we handle candidate privacy, cookies, Google AdSense ads, and data security.',
  keywords: 'Privacy Policy, SarkariResultCorner, AdSense Policy, Cookies, Data Protection',
  alternates: {
    canonical: 'https://sarkariresultcorner.com/privacy-policy'
  }
};

export default function PrivacyPolicyPage() {
  const lastUpdated = 'September 08, 2026';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Privacy Policy – SarkariResultCorner',
    description: 'Privacy Policy explaining data handling, cookies, Google AdSense compliance, and candidate privacy.',
    url: 'https://sarkariresultcorner.com/privacy-policy',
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
          <span className="text-foreground font-semibold">Privacy Policy</span>
        </nav>

        {/* Hero Header */}
        <header className="glass p-6 md:p-8 rounded-2xl border border-border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-success/5 pointer-events-none" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full mb-3">
              <Lock size={14} /> Legal & Compliance
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-outfit mb-2">
              Privacy Policy for SarkariResultCorner
            </h1>
            <p className="text-xs text-foreground-muted">
              Last updated: <strong>{lastUpdated}</strong>
            </p>
          </div>
        </header>

        {/* Policy Content */}
        <article className="bg-card p-6 md:p-10 rounded-2xl border border-border shadow-sm prose max-w-none text-xs text-foreground-muted space-y-6 leading-relaxed">
          
          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. Introduction</h2>
            <p>
              At <strong>SarkariResultCorner.com</strong> (accessible at <Link href="/" className="text-primary hover:underline">https://sarkariresultcorner.com</Link>), one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by SarkariResultCorner and how we use it.
            </p>
            <p>
              If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us at <a href="mailto:support@sarkariresultcorner.com" className="text-primary hover:underline">support@sarkariresultcorner.com</a>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. Consent</h2>
            <p>
              By using our website, you hereby consent to our Privacy Policy and agree to its terms.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. Information We Collect</h2>
            <p>
              SarkariResultCorner is primarily an informational search and notification portal. You are not required to create an account or provide sensitive personal financial information to browse government exam updates.
            </p>
            <p>
              If you contact us directly via email or our contact form, we may receive additional information such as your name, email address, the contents of the message and/or attachments you may send us, and any other information you may choose to provide.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. Client-Side Tools Privacy (Resizer & Calculators)</h2>
            <p>
              Our utility tools (including the <strong>Passport Photo & Signature Resizer</strong> and <strong>Age Calculator</strong>) operate 100% <strong>client-side inside your browser</strong> using HTML5 Canvas and JavaScript. Your photographs, signatures, and date of birth inputs are <strong>never uploaded, transmitted, or stored on our servers</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">5. Log Files</h2>
            <p>
              SarkariResultCorner follows a standard procedure of using log files. These files log visitors when they visit websites. All hosting companies do this as part of hosting services' analytics. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">6. Cookies and Web Beacons</h2>
            <p>
              Like any other website, SarkariResultCorner uses 'cookies'. These cookies are used to store information including visitors' preferences (such as dark/light mode toggle and bookmarked timelines stored in local browser storage) and the pages on the website that the visitor accessed or visited.
            </p>
          </section>

          <section className="space-y-2 bg-card-light p-4 rounded-xl border border-border">
            <h2 className="text-base font-bold text-primary flex items-center gap-1.5">
              <Cookie size={16} /> 7. Google DoubleClick DART Cookie & Third-Party Advertising
            </h2>
            <p>
              Google is one of our third-party vendors. It also uses cookies, known as DART cookies, to serve ads to our site visitors based upon their visit to www.sarkariresultcorner.com and other sites on the internet.
            </p>
            <p>
              However, visitors may choose to decline the use of DART cookies by visiting the Google ad and content network Privacy Policy at the following URL: <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-primary underline font-medium">https://policies.google.com/technologies/ads</a>.
            </p>
            <p>
              Third-party ad servers or ad networks use technologies like cookies, JavaScript, or Web Beacons that are used in their respective advertisements and links that appear on SarkariResultCorner. They automatically receive your IP address when this occurs. These technologies are used to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see on websites that you visit.
            </p>
            <p className="font-semibold text-foreground">
              Note that SarkariResultCorner has no access to or control over these cookies that are used by third-party advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">8. Third-Party Privacy Policies</h2>
            <p>
              SarkariResultCorner's Privacy Policy does not apply to other advertisers or external websites (such as official recruitment portals like ssc.gov.in or upsc.gov.in). Thus, we are advising you to consult the respective Privacy Policies of these third-party ad servers or official portals for more detailed information.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">9. Children's Information Protection (COPPA)</h2>
            <p>
              Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity.
            </p>
            <p>
              SarkariResultCorner does not knowingly collect any Personal Identifiable Information from children under the age of 13. If you think that your child provided this kind of information on our website, we strongly encourage you to contact us immediately and we will do our best efforts to promptly remove such information from our records.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-foreground">10. Contact Us Regarding Privacy</h2>
            <p>
              If you have any questions or suggestions about our Privacy Policy, do not hesitate to contact us at:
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
