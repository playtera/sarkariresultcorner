'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Search, Bookmark, BookmarkCheck, Calendar, MapPin, Award, Trash2, ArrowRight, CheckSquare, FileText, ExternalLink, Clock } from 'lucide-react';
import { getJobStatus, formatDisplayDate } from '@/lib/dateUtils';

export default function SearchAndGrid({ initialPosts = [] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // all, saved
  const [activeJobTab, setActiveJobTab] = useState('live'); // live, latest, expiring-soon

  // Synchronize bookmarked slugs from localStorage on mount
  useEffect(() => {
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
    
    // Trigger custom event to notify Header count
    window.dispatchEvent(new Event('bookmark-updated'));
  };

  // Filter posts based on search query
  const filteredPosts = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return initialPosts.map(post => {
      const status = post.status || getJobStatus(post);
      return { ...post, status };
    }).filter(post => {
      if (!query) return true;
      return (
        post.title?.toLowerCase().includes(query) ||
        post.description?.toLowerCase().includes(query) ||
        post.keywords?.toLowerCase().includes(query) ||
        post.department?.toLowerCase().includes(query) ||
        (post.states && post.states.some(s => s.toLowerCase().includes(query))) ||
        (post.qualifications && post.qualifications.some(q => q.toLowerCase().includes(query)))
      );
    });
  }, [initialPosts, searchQuery]);

  // Categorize posts with memoization
  const { results, admitCards, allJobs, answerKeys, syllabus, admissions } = useMemo(() => {
    return {
      results: filteredPosts.filter(p => p.category === 'result'),
      admitCards: filteredPosts.filter(p => p.category === 'admit-card'),
      allJobs: filteredPosts.filter(p => p.category === 'job'),
      answerKeys: filteredPosts.filter(p => p.category === 'answer-key'),
      syllabus: filteredPosts.filter(p => p.category === 'syllabus'),
      admissions: filteredPosts.filter(p => p.category === 'admission'),
    };
  }, [filteredPosts]);

  // Strict outdated filter: outdated jobs are NEVER shown in active job tabs
  const { liveJobs, latestJobs, expiringJobs } = useMemo(() => {
    const activeJobs = allJobs.filter(j => !j.status?.isOutdated);
    return {
      liveJobs: activeJobs,
      latestJobs: activeJobs.filter(j => j.status?.isLatest),
      expiringJobs: activeJobs.filter(j => j.status?.isExpiringSoon),
    };
  }, [allJobs]);

  let displayedJobs = liveJobs;
  if (activeJobTab === 'latest') displayedJobs = latestJobs;
  if (activeJobTab === 'expiring-soon') displayedJobs = expiringJobs;

  // Bookmarked posts
  const bookmarkedPosts = initialPosts.filter(p => savedSlugs.includes(p.slug));

  const renderPostList = (postsList, emptyText = 'No active updates', limit = 12) => {
    if (postsList.length === 0) {
      return (
        <div className="py-8 text-center text-xs text-foreground-soft font-medium">
          {emptyText}
        </div>
      );
    }

    const itemsToDisplay = searchQuery ? postsList : postsList.slice(0, limit);

    return (
      <ul className="flex flex-col">
        {itemsToDisplay.map(post => {
          const isSaved = savedSlugs.includes(post.slug);
          const status = post.status || {};
          const isExpiring = status.isExpiringSoon;
          const isNew = status.isLatest || post.isNew;

          return (
            <li key={post.slug} className="border-b border-border/40 hover:bg-border-light/20 transition-all duration-200">
              {!post.isLongPost && (post.isDirectLink || post.directUrl) ? (
                <a 
                  href={`/apply-online#${post.slug}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center justify-between p-3.5 gap-3 group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="bg-amber-400 text-slate-950 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        ⚡ Quick View <ExternalLink size={9} />
                      </span>
                      {isExpiring ? (
                        <span className="bg-rose-800 text-white border border-rose-600 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5">
                          ⏳ {status.daysLeft === 0 ? 'Today Last Day' : `${status.daysLeft}d left`}
                        </span>
                      ) : isNew ? (
                        <span className="bg-emerald-800 text-white border border-emerald-600 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                          🔥 New
                        </span>
                      ) : null}
                      {post.lastDate && (
                        <span className={`text-[10px] flex items-center gap-0.5 font-medium ${isExpiring ? 'text-rose-400 font-semibold' : 'text-foreground-muted'}`}>
                          <Calendar size={10} /> Last Date: {formatDisplayDate(post.lastDate)}
                        </span>
                      )}
                    </div>
                    <h4 className="text-[13.5px] font-semibold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                      {post.title.replace(/Notification – .*|Answer Key.*|2026.*/g, '').trim()}
                    </h4>
                    {post.shortDetail && (
                      <p className="text-[11px] text-foreground-muted mt-1 line-clamp-1">
                        {post.shortDetail}
                      </p>
                    )}
                  </div>
                  
                  {/* Actions: Bookmark Toggle */}
                  <button
                    onClick={(e) => toggleBookmark(post.slug, e)}
                    className={`p-2 rounded-lg transition-all ${
                      isSaved 
                        ? 'text-primary bg-primary/5 hover:bg-primary/10' 
                        : 'text-foreground-soft hover:text-primary hover:bg-card-light'
                    }`}
                    title={isSaved ? 'Remove Bookmark' : 'Save Job'}
                    aria-label={isSaved ? 'Remove Bookmark' : 'Save Job'}
                  >
                    {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  </button>
                </a>
              ) : (
                <Link prefetch={false} href={`/${post.slug}`} className="flex items-center justify-between p-3.5 gap-3 group">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      {isExpiring ? (
                        <span className="bg-rose-800 text-white border border-rose-600 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5">
                          ⏳ {status.daysLeft === 0 ? 'Today Last Day' : `${status.daysLeft}d left`}
                        </span>
                      ) : isNew ? (
                        <span className="bg-emerald-800 text-white border border-emerald-600 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                          🔥 New
                        </span>
                      ) : null}
                      {post.lastDate && (
                        <span className={`text-[10px] flex items-center gap-0.5 font-medium ${isExpiring ? 'text-rose-400 font-semibold' : 'text-foreground-muted'}`}>
                          <Calendar size={10} /> Last Date: {formatDisplayDate(post.lastDate)}
                        </span>
                      )}
                    </div>
                    <h4 className="text-[13.5px] font-semibold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                      {post.title.replace(/Notification – .*|Answer Key.*|2026.*/g, '').trim()}
                    </h4>
                    {post.shortDetail && (
                      <p className="text-[11px] text-foreground-muted mt-1 line-clamp-1">
                        {post.shortDetail}
                      </p>
                    )}
                  </div>
                  
                  {/* Actions: Bookmark Toggle */}
                  <button
                    onClick={(e) => toggleBookmark(post.slug, e)}
                    className={`p-2 rounded-lg transition-all ${
                      isSaved 
                        ? 'text-primary bg-primary/5 hover:bg-primary/10' 
                        : 'text-foreground-soft hover:text-primary hover:bg-card-light'
                    }`}
                    title={isSaved ? 'Remove Bookmark' : 'Save Job'}
                    aria-label={isSaved ? 'Remove Bookmark' : 'Save Job'}
                  >
                    {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  </button>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <section className="w-full flex flex-col gap-8">
      {/* 1. Unified Search Header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card p-4 rounded-2xl border border-border shadow-md select-none">
        
        {/* Toggle between All Updates and Bookmarks */}
        <div className="flex bg-card-light border border-border p-1 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 md:flex-none text-xs font-bold py-2.5 px-5 rounded-lg transition-all ${
              activeTab === 'all'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'text-foreground-muted hover:text-primary'
            }`}
          >
            All Live Updates
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 md:flex-none text-xs font-bold py-2.5 px-5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'saved'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'text-foreground-muted hover:text-primary'
            }`}
          >
            Saved Timeline ({savedSlugs.length})
          </button>
        </div>

        {/* Dynamic Search Box */}
        {activeTab === 'all' && (
          <div className="relative w-full md:max-w-md flex items-center">
            <Search size={18} className="absolute left-4 text-foreground-soft pointer-events-none" />
            <input
              type="text"
              id="site-search-input"
              name="search"
              aria-label="Search by Exam, Board, State, or Qualification"
              placeholder="Search by Exam, Board, State, or Qualification (e.g. SSC, UPSC, 12th Pass)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card-light border border-border rounded-xl pl-11 pr-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary placeholder-foreground-soft transition-colors"
            />
          </div>
        )}
      </div>

      {activeTab === 'saved' ? (
        // 2. SAVED TIMELINE DASHBOARD
        <div className="card glass-bookmarks p-6 rounded-2xl border border-border bg-card shadow-lg select-none" id="saved">
          <div className="flex items-center justify-between border-b border-border/60 pb-4 mb-6">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-0 flex items-center gap-2">
                <BookmarkCheck className="text-primary" /> Your Saved Timelines
              </h3>
              <p className="text-xs text-foreground-muted">Track application deadlines for recruitments you bookmarked.</p>
            </div>
            {savedSlugs.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('Clear all saved bookmarks?')) {
                    setSavedSlugs([]);
                    localStorage.setItem('saved_jobs', '[]');
                    window.dispatchEvent(new Event('bookmark-updated'));
                  }
                }}
                className="flex items-center gap-1 text-xs text-danger font-semibold hover:underline"
              >
                <Trash2 size={14} /> Clear All
              </button>
            )}
          </div>

          {bookmarkedPosts.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-3">
              <Bookmark size={40} className="text-foreground-soft" />
              <div>
                <span className="text-sm font-semibold text-foreground">No bookmarked jobs yet</span>
                <p className="text-xs text-foreground-soft mt-1">
                  Click the bookmark icon on any job update below to track it here.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarkedPosts.map(post => {
                const status = post.status || getJobStatus(post);
                const isExpiring = status.isExpiringSoon;

                return (
                  <div key={post.slug} className="p-4 rounded-xl border border-border bg-card-light hover:border-primary/40 transition-all flex flex-col justify-between gap-4 group relative">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                          {post.category}
                        </span>
                        {post.lastDate && (
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            isExpiring ? 'bg-danger/10 text-danger animate-pulse' : 'bg-card text-foreground-soft'
                          }`}>
                            Last: {formatDisplayDate(post.lastDate)}
                          </span>
                        )}
                      </div>
                      
                      {!post.isLongPost && (post.isDirectLink || post.directUrl) ? (
                        <a href={`/apply-online#${post.slug}`} target="_blank" rel="noopener noreferrer">
                          <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 cursor-pointer">
                            {post.title}
                          </h4>
                        </a>
                      ) : (
                        <Link prefetch={false} href={`/${post.slug}`}>
                          <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 cursor-pointer">
                            {post.title}
                          </h4>
                        </Link>
                      )}

                      <div className="flex items-center gap-3 text-[10px] text-foreground-muted mt-3">
                        {post.states && post.states[0] && (
                          <span className="flex items-center gap-0.5">
                            <MapPin size={10} /> {post.states[0]}
                          </span>
                        )}
                        {post.qualifications && post.qualifications[0] && (
                          <span className="flex items-center gap-0.5">
                            <Award size={10} /> {post.qualifications[0]}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-3 border-t border-border/40">
                      {!post.isLongPost && (post.isDirectLink || post.directUrl) ? (
                        <a href={`/apply-online#${post.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-bold flex items-center gap-1 hover:underline">
                          ⚡ Quick View <ExternalLink size={12} />
                        </a>
                      ) : (
                        <Link prefetch={false} href={`/${post.slug}`} className="text-xs text-primary font-bold flex items-center gap-1 hover:underline">
                          Details & Apply <ArrowRight size={12} />
                        </Link>
                      )}
                      <button
                        onClick={(e) => toggleBookmark(post.slug, e)}
                        className="text-xs text-danger font-semibold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        // 3. PRIMARY & SECONDARY CATEGORY GRIDS (All Updates)
        <div className="flex flex-col gap-8">
          
          {/* PRIMARY CATEGORIES */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Latest Results */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col" id="results">
              <div className="bg-gradient-to-r from-success/10 to-success/5 p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-success mb-0 flex items-center gap-1.5">
                  <CheckSquare size={16} /> Latest Results
                </h3>
                <Link prefetch={false} href="/results" className="text-xs text-success font-bold hover:underline flex items-center gap-0.5">
                  View All <ArrowRight size={12} />
                </Link>
              </div>
              <div className="flex-1">
                {renderPostList(results, 'No results listed')}
              </div>
            </div>

            {/* Column 2: Admit Card */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col content-auto" id="admit-card">
              <div className="bg-gradient-to-r from-info/10 to-info/5 p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-info mb-0 flex items-center gap-1.5">
                  <FileText size={16} /> Admit Cards
                </h3>
                <Link prefetch={false} href="/admit-card" className="text-xs text-info font-bold hover:underline flex items-center gap-0.5">
                  View All <ArrowRight size={12} />
                </Link>
              </div>
              <div className="flex-1">
                {renderPostList(admitCards, 'No admit cards listed')}
              </div>
            </div>

            {/* Column 3: Latest Jobs (WITH 3 TABS: LIVE, LATEST, EXPIRING SOON) */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col content-auto" id="jobs">
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-3.5 border-b border-border flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-primary mb-0 flex items-center gap-1.5">
                    <BookmarkCheck size={16} /> Latest Jobs (Online Forms)
                  </h3>
                  <Link prefetch={false} href="/latest-jobs" className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5">
                    View All <ArrowRight size={12} />
                  </Link>
                </div>

                {/* 3 Active Job Tabs: LIVE, LATEST, EXPIRY SOON */}
                <div className="flex items-center bg-card-light/80 p-1 rounded-xl border border-border/50 text-[11px] font-semibold gap-1">
                  <button
                    onClick={() => setActiveJobTab('live')}
                    className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1 ${
                      activeJobTab === 'live'
                        ? 'bg-blue-700 text-white shadow-sm font-bold'
                        : 'text-foreground-muted hover:text-primary'
                    }`}
                    title="All active jobs where application window is open"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Live ({liveJobs.length})
                  </button>
                  <button
                    onClick={() => setActiveJobTab('latest')}
                    className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1 ${
                      activeJobTab === 'latest'
                        ? 'bg-blue-700 text-white shadow-sm font-bold'
                        : 'text-foreground-muted hover:text-primary'
                    }`}
                    title="Jobs released in the last 7 days"
                  >
                    <span>🔥</span>
                    Latest ({latestJobs.length})
                  </button>
                  <button
                    onClick={() => setActiveJobTab('expiring-soon')}
                    className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1 ${
                      activeJobTab === 'expiring-soon'
                        ? 'bg-rose-700 text-white shadow-sm font-bold'
                        : 'text-foreground-muted hover:text-rose-400'
                    }`}
                    title="Jobs expiring within next 5 days"
                  >
                    <span>⏳</span>
                    Expiry Soon ({expiringJobs.length})
                  </button>
                </div>
              </div>
              <div className="flex-1">
                {renderPostList(
                  displayedJobs, 
                  activeJobTab === 'expiring-soon' 
                    ? 'No jobs expiring this week' 
                    : activeJobTab === 'latest' 
                    ? 'No jobs released this week' 
                    : 'No active job applications'
                )}
              </div>
            </div>

          </div>

          {/* SECONDARY CATEGORIES */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 content-auto">
            
            {/* Column 1: Answer Key */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col">
              <div className="bg-gradient-to-r from-warning/10 to-warning/5 p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-warning mb-0 flex items-center gap-1.5">
                  🔑 Answer Keys
                </h3>
              </div>
              <div className="flex-1">
                {renderPostList(answerKeys, 'No answer keys available')}
              </div>
            </div>

            {/* Column 2: Syllabus */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col">
              <div className="bg-gradient-to-r from-secondary/15 to-secondary/5 p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-foreground-muted mb-0 flex items-center gap-1.5">
                  📚 Syllabus & Exam Pattern
                </h3>
              </div>
              <div className="flex-1">
                {renderPostList(syllabus, 'No syllabus PDFs listed')}
              </div>
            </div>

            {/* Column 3: Admission / Important */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col">
              <div className="bg-gradient-to-r from-danger/10 to-danger/5 p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-danger mb-0 flex items-center gap-1.5">
                  🎓 Admissions & Certificates
                </h3>
              </div>
              <div className="flex-1">
                {renderPostList(admissions, 'No admissions links listed')}
              </div>
            </div>

          </div>

        </div>
      )}
    </section>
  );
}
