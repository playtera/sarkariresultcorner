import React from 'react';
import Link from 'next/link';
import { Send, ShieldAlert, Heart, ShieldCheck, FileText, PhoneCall, HelpCircle } from 'lucide-react';

export default function Footer() {
  const currentYear = 2026;

  return (
    <footer className="footer-area bg-card border-t border-border mt-16 py-12 px-6 relative select-none content-auto">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Column 1: Brand & Social Segment */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-info flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              S
            </div>
            <span className="font-outfit text-xl font-bold tracking-tight text-foreground">
              SarkariResult<span className="text-primary">Corner</span>
            </span>
          </div>
          <p className="text-xs text-foreground-muted leading-relaxed">
            India's modern educational alert portal. Providing 100% verified updates on Sarkari Results, Admit Cards, Latest Online Forms, and Syllabus for UPSC, SSC, Bank, Railway, and State PSC recruitments.
          </p>
          <a
            href="https://t.me/sarkariresult_corner"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 justify-center bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-md transition-all w-max mt-1 hover:scale-[1.02]"
          >
            <Send size={15} /> Join Telegram Alert Channel
          </a>
        </div>

        {/* Column 2: Quick Links */}
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-bold text-foreground relative pb-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-[2px] after:bg-primary">
            Quick Navigation
          </h3>
          <ul className="flex flex-col gap-2.5 text-xs text-foreground-muted">
            <li>
              <Link prefetch={false} href="/" className="hover:text-primary transition-colors">
                Home Portal
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/latest-jobs" className="hover:text-primary transition-colors">
                Latest Online Forms (Jobs)
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/admit-card" className="hover:text-primary transition-colors">
                Download Admit Cards
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/results" className="hover:text-primary transition-colors">
                Sarkari Result Sheets
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/#tools" className="hover:text-primary transition-colors">
                Free Student Utilities
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/#faq" className="hover:text-primary transition-colors">
                Frequently Asked Questions
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Important Policies (AdSense Mandatory) */}
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-bold text-foreground relative pb-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-[2px] after:bg-primary">
            Important Pages
          </h3>
          <ul className="flex flex-col gap-2.5 text-xs text-foreground-muted">
            <li>
              <Link prefetch={false} href="/about-us" className="hover:text-primary transition-colors flex items-center gap-1.5">
                About Us
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/contact-us" className="hover:text-primary transition-colors flex items-center gap-1.5">
                Contact Us & Support
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/privacy-policy" className="hover:text-primary transition-colors flex items-center gap-1.5 font-medium">
                Privacy Policy (GDPR / AdSense)
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/disclaimer" className="hover:text-primary transition-colors flex items-center gap-1.5">
                Disclaimer
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/terms-and-conditions" className="hover:text-primary transition-colors flex items-center gap-1.5">
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Popular Board Forms & Non-Govt Notice */}
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-bold text-foreground relative pb-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-[2px] after:bg-primary">
            Popular Board Forms
          </h3>
          <ul className="flex flex-col gap-2 text-xs text-foreground-muted mb-2">
            <li>
              <Link prefetch={false} href="/latest-jobs?q=ssc" className="hover:text-primary transition-colors">
                Staff Selection Commission (SSC)
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/latest-jobs?q=upsc" className="hover:text-primary transition-colors">
                Union Public Service Commission (UPSC)
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/latest-jobs?q=railway" className="hover:text-primary transition-colors">
                Railway Recruitment Board (RRB)
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/latest-jobs?q=bank" className="hover:text-primary transition-colors">
                IBPS & State Bank of India (SBI)
              </Link>
            </li>
          </ul>

          <div className="p-3 rounded-xl border border-warning/25 bg-warning/5 text-[11px] text-foreground-muted leading-relaxed">
            <span className="font-bold text-warning flex items-center gap-1 mb-1">
              <ShieldAlert size={13} /> Non-Govt Entity
            </span>
            SarkariResultCorner is not associated with any government department. Content is for informational purposes only.
          </div>
        </div>

      </div>

      {/* Bottom Legal Links Bar & Copyright */}
      <div className="container mx-auto border-t border-border/60 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-foreground-muted">
        <div>
          © {currentYear} <strong>SarkariResultCorner.com</strong>. All Rights Reserved.
        </div>

        {/* AdSense Legal Policy Row */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11.5px] text-foreground-muted">
          <Link prefetch={false} href="/about-us" className="hover:text-primary transition-colors">About Us</Link>
          <span>•</span>
          <Link prefetch={false} href="/contact-us" className="hover:text-primary transition-colors">Contact Us</Link>
          <span>•</span>
          <Link prefetch={false} href="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link>
          <span>•</span>
          <Link prefetch={false} href="/disclaimer" className="hover:text-primary transition-colors">Disclaimer</Link>
          <span>•</span>
          <Link prefetch={false} href="/terms-and-conditions" className="hover:text-primary transition-colors">Terms & Conditions</Link>
        </div>

        <div className="flex items-center gap-1 text-[11.5px]">
          Made with <Heart size={12} className="text-danger fill-danger animate-pulse" /> for Indian Aspirants.
        </div>
      </div>
    </footer>
  );
}
