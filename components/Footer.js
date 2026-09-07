import React from 'react';
import Link from 'next/link';
import { Send, Globe, Award, ShieldAlert, Heart } from 'lucide-react';

export default function Footer() {
  const currentYear = 2026;

  return (
    <footer className="footer-area bg-card border-t border-border mt-16 py-12 px-6 relative select-none">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Brand & Social Segment */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-info flex items-center justify-center text-white font-extrabold text-lg">
              S
            </div>
            <span className="font-outfit text-xl font-bold tracking-tight text-foreground">
              SarkariResult<span className="text-primary">Corner</span>
            </span>
          </div>
          <p className="text-sm text-foreground-muted leading-relaxed">
            India's most trusted educational alert portal. Providing instant updates on Sarkari Results, Admit Cards, Latest Online Forms, and Syllabus for UPSC, SSC, Bank, Railway, and State PSC recruitments.
          </p>
          <a
            href="https://t.me/sarkariresult_corner"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 justify-center bg-primary hover:bg-primary-hover text-white font-semibold text-sm py-2.5 px-4 rounded-xl shadow-md transition-all w-max mt-2 hover:scale-[1.02]"
          >
            <Send size={16} /> Join Telegram Alert Channel
          </a>
        </div>

        {/* Quick Links Column */}
        <div className="flex flex-col gap-4">
          <h4 className="text-base font-bold text-foreground relative pb-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:height-[2px] after:bg-primary">
            Quick Navigation
          </h4>
          <ul className="flex flex-col gap-2.5 text-sm text-foreground-muted">
            <li>
              <Link href="/" className="hover:text-primary transition-colors">
                Home Portal
              </Link>
            </li>
            <li>
              <Link href="/#jobs" className="hover:text-primary transition-colors">
                Latest Online Forms
              </Link>
            </li>
            <li>
              <Link href="/#admit-card" className="hover:text-primary transition-colors">
                Download Admit Cards
              </Link>
            </li>
            <li>
              <Link href="/#results" className="hover:text-primary transition-colors">
                Sarkari Result Sheets
              </Link>
            </li>
            <li>
              <Link href="/#tools" className="hover:text-primary transition-colors">
                Student Utilities
              </Link>
            </li>
          </ul>
        </div>

        {/* Popular Exams Column */}
        <div className="flex flex-col gap-4">
          <h4 className="text-base font-bold text-foreground relative pb-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:height-[2px] after:bg-primary">
            Popular Board Forms
          </h4>
          <ul className="flex flex-col gap-2.5 text-sm text-foreground-muted">
            <li>
              <Link href="/#jobs?q=ssc" className="hover:text-primary transition-colors">
                Staff Selection Commission (SSC)
              </Link>
            </li>
            <li>
              <Link href="/#jobs?q=upsc" className="hover:text-primary transition-colors">
                Union Public Service Commission (UPSC)
              </Link>
            </li>
            <li>
              <Link href="/#jobs?q=railway" className="hover:text-primary transition-colors">
                Railway Recruitment Board (RRB)
              </Link>
            </li>
            <li>
              <Link href="/#jobs?q=bank" className="hover:text-primary transition-colors">
                IBPS, SBI & NABARD Exams
              </Link>
            </li>
            <li>
              <Link href="/#jobs?q=police" className="hover:text-primary transition-colors">
                State Police & Army Recruitments
              </Link>
            </li>
          </ul>
        </div>

        {/* Disclaimer / Trust segment */}
        <div className="flex flex-col gap-4">
          <h4 className="text-base font-bold text-foreground relative pb-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:height-[2px] after:bg-primary flex items-center gap-1.5">
            <ShieldAlert size={18} className="text-warning" /> Disclaimer
          </h4>
          <p className="text-xs text-foreground-soft leading-relaxed">
            SarkariResultCorner.com is not associated with any government organization or board. All content provided here is collected from public official notifications for informational purposes only. Aspirants must cross-verify all details on the respective official websites before applying.
          </p>
        </div>

      </div>

      <div className="container mx-auto border-t border-border/60 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-foreground-muted">
        <div>
          © {currentYear} <strong>SarkariResultCorner.com</strong>. All Rights Reserved.
        </div>
        <div className="flex items-center gap-1">
          Made with <Heart size={12} className="text-danger fill-danger animate-pulse" /> for Indian Students & Aspirants.
        </div>
      </div>
    </footer>
  );
}
