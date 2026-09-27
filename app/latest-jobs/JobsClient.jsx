'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Briefcase, Calendar, MapPin, Award, ExternalLink, Bookmark, BookmarkCheck, ArrowRight, ShieldCheck, Zap, Clock, ChevronRight } from 'lucide-react';
import { formatDisplayDate } from '@/lib/dateUtils';

const QUALIFICATIONS = [
  'All',
  '10th Pass',
  '12th Pass',
  'Graduation',
  'Diploma',
  'Engineering'
];

export default function JobsClient({ jobs = [] }) {
  const [activeTab, setActiveTab] = useState('live'); // 'live', 'latest', 'expiring'
  const [selectedQual, setSelectedQual] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSlugs, setSavedSlugs] = useState([]);

  // Load saved bookmarks from localStorage on mount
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

  // Strictly filter out outdated jobs
  const activeJobs = useMemo(() => {
    return jobs.filter(j => !j.status?.isOutdated);
  }, [jobs]);

  const liveJobs = activeJobs;
  const latestJobs = useMemo(() => activeJobs.filter(j => j.status?.isLatest), [activeJobs]);
  const expiringJobs = useMemo(() => activeJobs.filter(j => j.status?.isExpiringSoon), [activeJobs]);

  // Tab selection
  const tabFilteredJobs = useMemo(() => {
    if (activeTab === 'latest') return latestJobs;
    if (activeTab === 'expiring') return expiringJobs;
    return liveJobs;
  }, [activeTab, liveJobs, latestJobs, expiringJobs]);

  // Secondary filters (qualification + search query)
  const displayedJobs = useMemo(() => {
    return tabFilteredJobs.filter(post => {
      // Qualification filter
      if (selectedQual !== 'All') {
        const hasQual = post.qualifications && post.qualifications.some(q => 
          q.toLowerCase().includes(selectedQual.toLowerCase())
        );
        const matchTitle = (post.title + ' ' + (post.shortDetail || '')).toLowerCase().includes(selectedQual.toLowerCase());
        if (!hasQual && !matchTitle) return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches = 
          post.title?.toLowerCase().includes(q) ||
          post.department?.toLowerCase().includes(q) ||
          post.description?.toLowerCase().includes(q) ||
          (post.states && post.states.some(s => s.toLowerCase().includes(q))) ||
          (post.qualifications && post.qualifications.some(ql => ql.toLowerCase().includes(q)));
        if (!matches) return false;
      }

      return true;
    });
  }, [tabFilteredJobs, selectedQual, searchQuery]);

  return (
    <div className="flex flex-col gap-8">
      {/* 1. Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-foreground-soft select-none">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight size={12} />
        <span className="text-foreground font-semibold">Latest Govt Jobs 2026</span>
      </nav>

      {/* 2. Hero Header */}
      <header className="glass p-6 md:p-8 rounded-2xl border border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-warning/5 pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold mb-3">
              <Briefcase size={14} /> Official Recruitment Portal 2026
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-outfit mb-2">
              Latest Govt Jobs (Online Forms 2026)
            </h1>
            <p className="text-sm text-foreground-muted max-w-2xl leading-relaxed">
              Explore all active central and state government recruitment notifications, online application links, eligibility criteria, and deadlines. Only active, non-expired recruitments are listed.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="grid grid-cols-3 gap-3 bg-card-light p-3 rounded-xl border border-border/80 text-center select-none min-w-[280px]">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-emerald-400 font-outfit">{liveJobs.length}</span>
              <span className="text-[10px] text-foreground-soft uppercase tracking-wider font-semibold">Live Forms</span>
            </div>
            <div className="flex flex-col border-x border-border/60">
              <span className="text-lg font-bold text-primary font-outfit">{latestJobs.length}</span>
              <span className="text-[10px] text-foreground-soft uppercase tracking-wider font-semibold">Fresh / New</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-danger font-outfit">{expiringJobs.length}</span>
              <span className="text-[10px] text-foreground-soft uppercase tracking-wider font-semibold">Expiring</span>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Status Tabs (LIVE, LATEST, EXPIRING SOON) */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-card p-4 rounded-2xl border border-border shadow-sm select-none">
        {/* Main Status Tabs */}
        <div className="flex bg-card-light border border-border p-1 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setActiveTab('live')}
            className={`flex-1 md:flex-none text-xs font-bold py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'live'
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground-muted hover:text-primary'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            All Live Jobs ({liveJobs.length})
          </button>
          <button
            onClick={() => setActiveTab('latest')}
            className={`flex-1 md:flex-none text-xs font-bold py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'latest'
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground-muted hover:text-primary'
            }`}
          >
            <span>🔥</span>
            Released This Week ({latestJobs.length})
          </button>
          <button
            onClick={() => setActiveTab('expiring')}
            className={`flex-1 md:flex-none text-xs font-bold py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'expiring'
                ? 'bg-danger text-white shadow-sm'
                : 'text-foreground-muted hover:text-danger'
            }`}
          >
            <span>⏳</span>
            Expiring Soon ({expiringJobs.length})
          </button>
        </div>

        {/* Real-time Search Box */}
        <div className="relative w-full md:max-w-md flex items-center">
          <Search size={18} className="absolute left-4 text-foreground-soft pointer-events-none" />
          <input
            type="text"
            placeholder="Filter by Job title, Board, State (e.g. SSC, UP, BPSC)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-card-light border border-border rounded-xl pl-11 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary placeholder-foreground-soft transition-colors"
          />
        </div>
      </div>

      {/* 4. Qualification Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin select-none">
        <span className="text-xs font-bold text-foreground-soft flex-shrink-0 mr-1">Eligibility:</span>
        {QUALIFICATIONS.map(qual => (
          <button
            key={qual}
            onClick={() => setSelectedQual(qual)}
            className={`text-xs px-3.5 py-1.5 rounded-full border transition-all flex-shrink-0 font-medium ${
              selectedQual === qual
                ? 'bg-primary text-white border-primary shadow-sm font-bold'
                : 'bg-card border-border text-foreground-muted hover:border-primary hover:text-primary'
            }`}
          >
            {qual}
          </button>
        ))}
      </div>

      {/* 5. Job Cards Grid */}
      {displayedJobs.length === 0 ? (
        <div className="card p-12 rounded-2xl border border-border bg-card text-center flex flex-col items-center justify-center gap-3 select-none">
          <Briefcase size={40} className="text-foreground-soft" />
          <h3 className="text-base font-bold text-foreground">No active recruitments found</h3>
          <p className="text-xs text-foreground-muted max-w-sm">
            No recruitments match your current search query or filter. Try clearing filters to see all live jobs.
          </p>
          {(searchQuery || selectedQual !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedQual('All');
              }}
              className="mt-2 text-xs text-primary font-bold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedJobs.map(post => {
            const isSaved = savedSlugs.includes(post.slug);
            const status = post.status || {};
            const isExpiring = status.isExpiringSoon;
            const isNew = status.isLatest;

            return (
              <div 
                key={post.slug}
                className="p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all flex flex-col justify-between gap-4 shadow-sm hover:shadow-md group relative"
              >
                <div>
                  {/* Top Bar: Dept + Badges */}
                  <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                    <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      {post.department || 'Govt Recruitment'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isExpiring ? (
                        <span className="bg-danger/15 text-danger border border-danger/30 text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5 animate-pulse">
                          ⏳ {status.daysLeft === 0 ? 'Today Last Day' : `${status.daysLeft}d left`}
                        </span>
                      ) : isNew ? (
                        <span className="bg-success/15 text-success text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
                          🔥 New
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Title */}
                  {!post.isLongPost && (post.isDirectLink || post.directUrl) ? (
                    <a href={`/apply-online#${post.slug}`} target="_blank" rel="noopener noreferrer">
                      <h3 className="text-[15px] font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 cursor-pointer mb-2">
                        {post.title}
                      </h3>
                    </a>
                  ) : (
                    <Link href={`/${post.slug}`}>
                      <h3 className="text-[15px] font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 cursor-pointer mb-2">
                        {post.title}
                      </h3>
                    </Link>
                  )}

                  {/* Short summary or details */}
                  {post.shortDetail && (
                    <p className="text-xs text-foreground-muted line-clamp-2 mb-3 leading-relaxed">
                      {post.shortDetail}
                    </p>
                  )}

                  {/* Meta pills: Last Date, State, Eligibility */}
                  <div className="flex flex-col gap-1.5 text-xs text-foreground-soft pt-2 border-t border-border/40">
                    {post.lastDate && (
                      <div className={`flex items-center gap-1.5 font-medium ${isExpiring ? 'text-danger font-semibold' : ''}`}>
                        <Calendar size={13} className={isExpiring ? 'text-danger' : 'text-foreground-soft'} />
                        <span>Last Date: <strong>{formatDisplayDate(post.lastDate)}</strong></span>
                      </div>
                    )}
                    {post.states && post.states[0] && (
                      <div className="flex items-center gap-1.5">
                        <MapPin size={13} className="text-foreground-soft" />
                        <span>Location: {post.states.join(', ')}</span>
                      </div>
                    )}
                    {post.qualifications && post.qualifications[0] && (
                      <div className="flex items-center gap-1.5">
                        <Award size={13} className="text-foreground-soft" />
                        <span>Eligibility: {post.qualifications.join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-border/50 select-none">
                  {!post.isLongPost && (post.isDirectLink || post.directUrl) ? (
                    <a
                      href={`/apply-online#${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1 transition-all shadow-sm"
                    >
                      ⚡ Quick View <ExternalLink size={12} />
                    </a>
                  ) : (
                    <Link
                      href={`/${post.slug}`}
                      className="bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1 transition-all shadow-sm"
                    >
                      Apply & Details <ArrowRight size={12} />
                    </Link>
                  )}

                  {/* Bookmark Button */}
                  <button
                    onClick={(e) => toggleBookmark(post.slug, e)}
                    className={`p-2 rounded-xl border transition-all ${
                      isSaved
                        ? 'bg-primary/10 border-primary/30 text-primary'
                        : 'bg-card-light border-border text-foreground-soft hover:text-primary hover:border-primary/40'
                    }`}
                    title={isSaved ? 'Remove Bookmark' : 'Save Job'}
                  >
                    {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. SEO Informative Article & Guide */}
      <section className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm select-none mt-4">
        <h2 className="text-lg font-bold text-foreground mb-3">
          How to Apply for Latest Govt Jobs 2026 on SarkariResultCorner?
        </h2>
        <div className="prose max-w-none text-xs text-foreground-muted space-y-3 leading-relaxed">
          <p>
            Securing a government position requires staying ahead of tight deadlines and strict eligibility norms. Our dedicated <strong>Latest Govt Jobs 2026</strong> portal lists all active notifications categorized by urgency:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>🟢 Live Jobs:</strong> All active recruitments where application portals are open and accept online submissions.</li>
            <li><strong>🔥 Released This Week:</strong> Fresh notifications published within the past 7 days. Be among the first to register before server traffic peaks.</li>
            <li><strong>⏳ Expiring Soon:</strong> Recruitments with 7 or fewer days remaining. Apply immediately to avoid last-minute portal gateway crashes.</li>
          </ul>
          <p>
            Before filling any form, prepare scanned copies of your passport photograph, signature, 10th marksheet, and category certificate (OBC/EWS/SC/ST). Use our free <strong>Image Resizer Tool</strong> on the homepage to meet official dimensions (20KB - 50KB).
          </p>
        </div>
      </section>
    </div>
  );
}
