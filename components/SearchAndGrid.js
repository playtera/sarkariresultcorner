'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bookmark, BookmarkCheck, Calendar, MapPin, Award, Trash2, ArrowRight, CheckSquare, FileText } from 'lucide-react';

export default function SearchAndGrid({ initialPosts = [] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // all, saved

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
  const filteredPosts = initialPosts.filter(post => {
    const query = searchQuery.toLowerCase().trim();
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

  // Categorize posts
  const results = filteredPosts.filter(p => p.category === 'result');
  const admitCards = filteredPosts.filter(p => p.category === 'admit-card');
  const jobs = filteredPosts.filter(p => p.category === 'job');
  const answerKeys = filteredPosts.filter(p => p.category === 'answer-key');
  const syllabus = filteredPosts.filter(p => p.category === 'syllabus');
  const admissions = filteredPosts.filter(p => p.category === 'admission');

  // Bookmarked posts
  const bookmarkedPosts = initialPosts.filter(p => savedSlugs.includes(p.slug));

  const renderPostList = (postsList, emptyText = 'No active updates') => {
    if (postsList.length === 0) {
      return (
        <div className="py-8 text-center text-xs text-foreground-soft font-medium">
          {emptyText}
        </div>
      );
    }

    return (
      <ul className="flex flex-col">
        {postsList.map(post => {
          const isSaved = savedSlugs.includes(post.slug);
          const isNew = post.isNew;

          return (
            <li key={post.slug} className="border-b border-border/40 hover:bg-border-light/20 transition-all duration-200">
              <Link href={`/${post.slug}`} className="flex items-center justify-between p-3.5 gap-3 group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    {/* Badge details */}
                    {isNew && (
                      <span className="bg-success/15 text-success text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                        New
                      </span>
                    )}
                    {post.lastDate && (
                      <span className="text-[10px] text-foreground-soft flex items-center gap-0.5 font-medium">
                        <Calendar size={10} /> Last Date: {post.lastDate}
                      </span>
                    )}
                  </div>
                  <h4 className="text-[13.5px] font-semibold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                    {post.title.replace(/Notification – .*|Answer Key.*|2026.*/g, '').trim()}
                  </h4>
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
                >
                  {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                </button>
              </Link>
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
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground-muted hover:text-primary'
            }`}
          >
            All Live Updates
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 md:flex-none text-xs font-bold py-2.5 px-5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'saved'
                ? 'bg-primary text-white shadow-sm'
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
              placeholder="Search by Exam, Board, State, or Qualification (e.g. UPSC, 10th Pass)..."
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
                const isUrgent = post.isUrgent;

                return (
                  <div key={post.slug} className="p-4 rounded-xl border border-border bg-card-light hover:border-primary/40 transition-all flex flex-col justify-between gap-4 group relative">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                          {post.category}
                        </span>
                        {post.lastDate && (
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            isUrgent ? 'bg-danger/10 text-danger animate-pulse' : 'bg-card text-foreground-soft'
                          }`}>
                            Last: {post.lastDate}
                          </span>
                        )}
                      </div>
                      
                      <Link href={`/${post.slug}`}>
                        <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 cursor-pointer">
                          {post.title}
                        </h4>
                      </Link>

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
                      <Link href={`/${post.slug}`} className="text-xs text-primary font-bold flex items-center gap-1 hover:underline">
                        Details & Apply <ArrowRight size={12} />
                      </Link>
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
              </div>
              <div className="flex-1">
                {renderPostList(results, 'No results listed')}
              </div>
            </div>

            {/* Column 2: Admit Card */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col" id="admit-card">
              <div className="bg-gradient-to-r from-info/10 to-info/5 p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-info mb-0 flex items-center gap-1.5">
                  <FileText size={16} /> Admit Cards
                </h3>
              </div>
              <div className="flex-1">
                {renderPostList(admitCards, 'No admit cards listed')}
              </div>
            </div>

            {/* Column 3: Latest Jobs */}
            <div className="card glass-column rounded-2xl overflow-hidden border border-border bg-card shadow-md flex flex-col" id="jobs">
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-primary mb-0 flex items-center gap-1.5">
                  <BookmarkCheck size={16} /> Latest Jobs (Online Forms)
                </h3>
              </div>
              <div className="flex-1">
                {renderPostList(jobs, 'No active job applications')}
              </div>
            </div>

          </div>

          {/* SECONDARY CATEGORIES */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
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

      <style jsx>{`
        .bg-card-light {
          background: rgba(255, 255, 255, 0.02);
        }
        [data-theme='light'] .bg-card-light {
          background: #f1f5f9;
        }
        .glass-column {
          min-height: 380px;
        }
      `}</style>
    </section>
  );
}
