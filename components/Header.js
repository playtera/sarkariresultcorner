'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sun, Moon, Menu, X, Bookmark, Zap, HelpCircle, Briefcase, FileText, CheckSquare } from 'lucide-react';

export default function Header({ tickerItems = [] }) {
  const [theme, setTheme] = useState('dark');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [savedCount, setSavedCount] = useState(0);

  // Synchronize theme with localStorage and root element
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Sync saved jobs count
    const updateSavedCount = () => {
      const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
      setSavedCount(saved.length);
    };

    updateSavedCount();
    // Listen for storage updates
    window.addEventListener('storage', updateSavedCount);
    // Listen for custom bookmark toggle events
    window.addEventListener('bookmark-updated', updateSavedCount);

    return () => {
      window.removeEventListener('storage', updateSavedCount);
      window.removeEventListener('bookmark-updated', updateSavedCount);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const defaultTicker = [
    '🔥 SSC GD Constable 2026 Answer Key Out – Objection Link Active',
    '🆕 HSSC CET Group C 2026 Warder & Jail Staff Online Form Started',
    '⚡ Allahabad High Court RO ARO CA 2026 Notification Released – Apply Now',
    '📢 UP Police Constable 2026 Re-Exam Result Coming Soon',
    '🎓 NTA NEET UG 2026 Admission Counseling Schedule Released'
  ];

  const activeTickerItems = tickerItems.length > 0 ? tickerItems : defaultTicker;

  return (
    <header className="glass-header w-full z-50">
      {/* 1. Breaking News Ticker */}
      <div className="ticker-container bg-primary text-white text-xs font-semibold py-2 px-4 overflow-hidden flex items-center relative select-none">
        <div className="ticker-badge bg-danger px-3 py-0.5 rounded text-[10px] uppercase tracking-wider mr-3 flex-shrink-0 animate-pulse">
          LATEST
        </div>
        <div className="ticker-track">
          <div className="ticker-items">
            {activeTickerItems.map((item, idx) => (
              <span key={idx} className="ticker-item inline-block mr-12 hover:text-warning transition-colors">
                {item}
              </span>
            ))}
            {/* Duplicate for infinite loop */}
            {activeTickerItems.map((item, idx) => (
              <span key={`dup-${idx}`} className="ticker-item inline-block mr-12 hover:text-warning transition-colors">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-info flex items-center justify-center text-white font-extrabold text-lg shadow-md group-hover:scale-105 transition-transform">
            S
          </div>
          <span className="font-outfit text-xl font-bold tracking-tight">
            SarkariResult<span className="text-primary">Corner</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-foreground-muted">
          <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
            Home
          </Link>
          <Link href="/latest-jobs" className="hover:text-primary transition-colors flex items-center gap-1">
            <Briefcase size={14} /> Jobs
          </Link>
          <Link href="/admit-card" className="hover:text-primary transition-colors flex items-center gap-1">
            <FileText size={14} /> Admit Cards
          </Link>
          <Link href="/results" className="hover:text-primary transition-colors flex items-center gap-1">
            <CheckSquare size={14} /> Results
          </Link>
          <Link href="/#tools" className="hover:text-primary transition-colors flex items-center gap-1">
            <Zap size={14} /> Tools
          </Link>
          <Link href="/#faq" className="hover:text-primary transition-colors flex items-center gap-1">
            <HelpCircle size={14} /> FAQ
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Saved Jobs / Bookmarks count */}
          <Link href="/#saved" className="relative p-2 text-foreground-muted hover:text-primary transition-colors rounded-full hover:bg-card-light flex items-center" title="Saved Jobs">
            <Bookmark size={20} />
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-danger text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-bounce">
                {savedCount}
              </span>
            )}
          </Link>

          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-foreground-muted hover:text-primary transition-colors rounded-full hover:bg-card-light"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 lg:hidden text-foreground-muted hover:text-primary transition-colors rounded-full"
            aria-label="Toggle Menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* 3. Mobile Navigation Menu */}
      {isMenuOpen && (
        <div className="lg:hidden w-full border-t border-border bg-background/95 backdrop-blur-lg px-4 py-4 flex flex-col gap-3 transition-all duration-300">
          <Link href="/" onClick={() => setIsMenuOpen(false)} className="py-2 hover:text-primary border-b border-border-light">
            Home
          </Link>
          <Link href="/latest-jobs" onClick={() => setIsMenuOpen(false)} className="py-2 hover:text-primary border-b border-border-light flex items-center gap-2">
            <Briefcase size={16} /> Latest Jobs
          </Link>
          <Link href="/admit-card" onClick={() => setIsMenuOpen(false)} className="py-2 hover:text-primary border-b border-border-light flex items-center gap-2">
            <FileText size={16} /> Admit Cards
          </Link>
          <Link href="/results" onClick={() => setIsMenuOpen(false)} className="py-2 hover:text-primary border-b border-border-light flex items-center gap-2">
            <CheckSquare size={16} /> Results
          </Link>
          <Link href="/#tools" onClick={() => setIsMenuOpen(false)} className="py-2 hover:text-primary border-b border-border-light flex items-center gap-2">
            <Zap size={16} /> Calculators & Tools
          </Link>
          <Link href="/#faq" onClick={() => setIsMenuOpen(false)} className="py-2 hover:text-primary flex items-center gap-2">
            <HelpCircle size={16} /> FAQ
          </Link>
        </div>
      )}

      {/* Styled Ticker CSS inline scoped rules to prevent bleed */}
      <style jsx global>{`
        .glass-header {
          position: sticky;
          top: 0;
          background: var(--glass-bg);
          border-bottom: 1px solid var(--glass-border);
          backdrop-filter: blur(var(--glass-blur));
          -webkit-backdrop-filter: blur(var(--glass-blur));
        }
        .ticker-container {
          height: 36px;
        }
        .ticker-track {
          flex: 1;
          display: flex;
          overflow: hidden;
        }
        .ticker-items {
          display: inline-block;
          white-space: nowrap;
          animation: tickerLoop 35s linear infinite;
        }
        .ticker-items:hover {
          animation-play-state: paused;
          cursor: pointer;
        }
        .ticker-item {
          padding-right: 1.5rem;
          color: rgba(255, 255, 255, 0.95);
        }
        @keyframes tickerLoop {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
      `}</style>
    </header>
  );
}
