'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, CheckSquare, Calendar, ExternalLink, Bookmark, BookmarkCheck, ArrowRight, ChevronRight, CheckCircle, Award } from 'lucide-react';
import { formatDisplayDate } from '@/lib/dateUtils';

const BOARDS = ['All', 'SSC', 'UPSC', 'Railway', 'Banking', 'UP Police', 'Board Results'];

export default function ResultsClient({ results = [] }) {
  const [selectedBoard, setSelectedBoard] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSlugs, setSavedSlugs] = useState([]);

  React.useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    setSavedSlugs(saved);
  }, []);

  const toggleBookmark = (slug, e) => {
    e.preventDefault();
    e.stopPropagation();
    let updated;
    if (savedSlugs.includes(slug)) {
      updated = savedSlugs.filter(s => s !== slug);
    } else {
      updated = [...savedSlugs, slug];
    }
    setSavedSlugs(updated);
    localStorage.setItem('saved_jobs', JSON.stringify(updated));
    window.dispatchEvent(new Event('bookmark-updated'));
  };

  const displayedResults = useMemo(() => {
    return results.filter(post => {
      // Board filter
      if (selectedBoard !== 'All') {
        const text = (post.title + ' ' + (post.department || '')).toLowerCase();
        if (!text.includes(selectedBoard.toLowerCase())) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches = 
          post.title?.toLowerCase().includes(q) ||
          post.department?.toLowerCase().includes(q) ||
          post.description?.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [results, selectedBoard, searchQuery]);

  return (
    <div className="flex flex-col gap-8">
      {/* 1. Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-foreground-soft select-none">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight size={12} />
        <span className="text-foreground font-semibold">Sarkari Results 2026</span>
      </nav>

      {/* 2. Hero Header */}
      <header className="glass p-6 md:p-8 rounded-2xl border border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-success/5 via-transparent to-primary/5 pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-success/10 text-success px-3 py-1 rounded-full text-xs font-bold mb-3">
              <CheckSquare size={14} /> Official Examination Results 2026
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-outfit mb-2">
              Sarkari Result 2026 (Live Declared Lists)
            </h1>
            <p className="text-sm text-foreground-muted max-w-2xl leading-relaxed">
              Check latest declared examination results, final merit lists, cutoff marks, and scorecards for central & state recruitment boards.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-card-light p-3 rounded-xl border border-border/80 text-center select-none min-w-[220px]">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-success font-outfit">{results.length}</span>
              <span className="text-[10px] text-foreground-soft uppercase tracking-wider font-semibold">Results Active</span>
            </div>
            <div className="flex flex-col border-l border-border/60">
              <span className="text-lg font-bold text-primary font-outfit">Instant</span>
              <span className="text-[10px] text-foreground-soft uppercase tracking-wider font-semibold">Fast Links</span>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Search and Board Pills */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-card p-4 rounded-2xl border border-border shadow-sm select-none">
        {/* Board Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 scrollbar-thin">
          {BOARDS.map(board => (
            <button
              key={board}
              onClick={() => setSelectedBoard(board)}
              className={`text-xs px-3.5 py-2 rounded-xl border transition-all flex-shrink-0 font-semibold ${
                selectedBoard === board
                  ? 'bg-success text-white border-success shadow-sm'
                  : 'bg-card-light border-border text-foreground-muted hover:text-success hover:border-success/40'
              }`}
            >
              {board}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:max-w-md flex items-center">
          <Search size={18} className="absolute left-4 text-foreground-soft pointer-events-none" />
          <input
            type="text"
            placeholder="Search exam result (e.g. UP Police, GD, UPSC)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card-light border border-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-success placeholder-foreground-soft transition-colors"
          />
        </div>
      </div>

      {/* 4. Results List Grid */}
      {displayedResults.length === 0 ? (
        <div className="card p-12 rounded-2xl border border-border bg-card text-center flex flex-col items-center justify-center gap-3 select-none">
          <CheckSquare size={40} className="text-foreground-soft" />
          <h3 className="text-base font-bold text-foreground">No results found</h3>
          <p className="text-xs text-foreground-muted max-w-sm">
            Try adjusting your search query or selecting "All" to view all published examination results.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedResults.map(post => {
            const isSaved = savedSlugs.includes(post.slug);
            const isNew = post.isNew || post.status?.isLatest;

            return (
              <div 
                key={post.slug}
                className="p-5 rounded-2xl border border-border bg-card hover:border-success/50 transition-all flex flex-col justify-between gap-4 shadow-sm hover:shadow-md group relative"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                    <span className="bg-success/10 text-success text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      {post.department || 'Declared Result'}
                    </span>
                    {isNew && (
                      <span className="bg-success/15 text-success text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                        🟢 Declared
                      </span>
                    )}
                  </div>

                  {!post.isLongPost && (post.isDirectLink || post.directUrl) ? (
                    <a href={`/apply-online#${post.slug}`} target="_blank" rel="noopener noreferrer">
                      <h3 className="text-[15px] font-bold text-foreground group-hover:text-success transition-colors leading-snug line-clamp-2 cursor-pointer mb-2">
                        {post.title}
                      </h3>
                    </a>
                  ) : (
                    <Link href={`/${post.slug}`}>
                      <h3 className="text-[15px] font-bold text-foreground group-hover:text-success transition-colors leading-snug line-clamp-2 cursor-pointer mb-2">
                        {post.title}
                      </h3>
                    </Link>
                  )}

                  {post.description && (
                    <p className="text-xs text-foreground-muted line-clamp-2 mb-3 leading-relaxed">
                      {post.description}
                    </p>
                  )}

                  {post.publishedAt && (
                    <div className="flex items-center gap-1.5 text-xs text-foreground-soft pt-2 border-t border-border/40">
                      <Calendar size={13} />
                      <span>Declared on: <strong>{formatDisplayDate(post.publishedAt)}</strong></span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/50 select-none">
                  {!post.isLongPost && (post.isDirectLink || post.directUrl) ? (
                    <a
                      href={`/apply-online#${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-success hover:bg-success/90 text-white text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1 transition-all shadow-sm"
                    >
                      <CheckCircle size={12} /> Check Result
                    </a>
                  ) : (
                    <Link
                      href={`/${post.slug}`}
                      className="bg-success hover:bg-success/90 text-white text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1 transition-all shadow-sm"
                    >
                      View Result Sheet <ArrowRight size={12} />
                    </Link>
                  )}

                  <button
                    onClick={(e) => toggleBookmark(post.slug, e)}
                    className={`p-2 rounded-xl border transition-all ${
                      isSaved
                        ? 'bg-success/10 border-success/30 text-success'
                        : 'bg-card-light border-border text-foreground-soft hover:text-success hover:border-success/40'
                    }`}
                    title={isSaved ? 'Remove Bookmark' : 'Save Update'}
                  >
                    {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Guide Section */}
      <section className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm select-none mt-4">
        <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
          <Award className="text-success" size={20} /> How to Check Sarkari Results & Cutoff Scores?
        </h2>
        <div className="prose max-w-none text-xs text-foreground-muted space-y-2.5 leading-relaxed">
          <p>
            When recruitment boards announce written exam or final merit lists, candidate scorecards are published on server-heavy websites. To check your results quickly:
          </p>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>Find your exam from the list above and click <strong>"Check Result"</strong>.</li>
            <li>If a PDF Merit list is released, press <kbd className="px-1.5 py-0.5 rounded bg-card-light border border-border text-[11px]">Ctrl + F</kbd> and search your <strong>Roll Number</strong> or <strong>Name</strong>.</li>
            <li>If an individual scorecard portal is active, login with your Registration credentials.</li>
            <li>Download and save your score report for Document Verification (DV) and Medical rounds.</li>
          </ol>
        </div>
      </section>
    </div>
  );
}
