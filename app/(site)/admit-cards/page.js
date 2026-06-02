'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, Clock, AlertTriangle, ArrowRight, ExternalLink, ArrowDownCircle, CheckSquare, RefreshCw, Search } from 'lucide-react';
import Link from 'next/link';
import JobCard from '@/components/JobCard';
import AdmitCardsSEO from '@/components/AdmitCardsSEO';

export default function AdmitCardsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAdmitCards = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch('/api/results?category=admit-card', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        setError(json.error || 'Failed to load admit cards');
      }
    } catch (err) {
      console.error('Failed to load admit cards:', err);
      setError('Connection to Admit Cards API failed.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdmitCards();
  }, []);

  const [searchTerm, setSearchTerm] = useState('');

  // Auto-initialize search query on mount if ?s=, ?search=, or ?q= is in the URL (Pure JS - prevents SSR de-opt)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const query = params.get('s') || params.get('search') || params.get('q');
      if (query) {
        setSearchTerm(decodeURIComponent(query).trim());
      }
    }
  }, []);

  const filteredToday = (data?.grouped?.today || []).filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredYesterday = (data?.grouped?.yesterday || []).filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOlder = {};
  const olderDates = data?.grouped?.older ? Object.keys(data.grouped.older) : [];
  olderDates.forEach(dateKey => {
    const list = (data.grouped.older[dateKey] || []).filter(item => 
      item.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (list.length > 0) {
      filteredOlder[dateKey] = list;
    }
  });
  const filteredOlderDates = Object.keys(filteredOlder);

  const filteredUpcoming = (data?.upcoming || []).filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const hasTodayCards = filteredToday.length > 0;
  const hasYesterdayCards = filteredYesterday.length > 0;

  return (
    <div className="results-container">
      <div className="results-content">
        {/* Main Header */}
        <div className="hero-section glass-card">
          <div className="headline-badge">
            <Sparkles size={14} /> Active Hall Tickets
          </div>
          <h1 className="main-title">
            Latest Admit Cards <span className="text-gradient">2026</span>
          </h1>
          <p className="subtitle">
            All Central & State Level Exam Admit Cards, Hall Tickets, and Call Letters
          </p>
          
          <div className="meta-info">
            <span className="meta-item">
              <Clock size={14} /> Last Updated: {data?.lastUpdated || 'Loading...'}
            </span>
            <button className="refresh-btn" onClick={() => fetchAdmitCards(true)} disabled={refreshing}>
              <RefreshCw size={14} className={refreshing ? 'spin' : ''} /> {refreshing ? 'Refreshing...' : 'Refresh List'}
            </button>
          </div>

          <div className="list-search-bar" style={{ width: '100%', maxWidth: '500px', position: 'relative', marginTop: '1.5rem' }}>
            <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input 
              type="text" 
              placeholder="Search admit cards, boards, or posts..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '999px',
                padding: '0.85rem 1rem 0.85rem 3rem',
                color: 'white',
                fontSize: '0.95rem',
                outline: 'none',
                transition: 'all 0.3s'
              }}
            />
          </div>
        </div>

        {/* Dynamic Hinglish Intro Box (AdSense Shield) */}
        <div className="intro-container glass-card">
          <div className="intro-header">
            <div className="alert-pulse red"></div>
            <h3>📢 Latest Admit Card Announcements</h3>
          </div>
          <p className="intro-text">
            {loading ? 'Admit Card details fetch kiye ja rahe hain...' : data?.introBoxText}
          </p>
        </div>

        {loading ? (
          <div className="loading-state glass-card">
            <div className="spinner"></div>
            <p>Fetching active admit cards from database...</p>
          </div>
        ) : error ? (
          <div className="error-state glass-card">
            <AlertTriangle size={32} style={{ color: '#ef4444' }} />
            <p>Error: {error}</p>
          </div>
        ) : (
          <div className="results-sections-wrapper">
            {/* Aaj (Today) Section */}
            {hasTodayCards && (
              <div className="date-block glass-card">
                <div className="section-header">
                  <div className="title-left">
                    <span className="pulse-dot red"></span>
                    <h2>Aaj Ke Admit Cards — Today</h2>
                  </div>
                  <span className="count-badge red">{filteredToday.length} Released</span>
                </div>
                <div className="cards-grid">
                  {filteredToday.map(item => (
                    <JobCard
                      key={item.id}
                      title={item.title}
                      link={item.link}
                      date={item.formattedTime}
                      isPending={item.is_upcoming}
                      links={item.links}
                      department={item.department}
                      hideMeta={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Kal (Yesterday) Section */}
            {hasYesterdayCards && (
              <div className="date-block glass-card">
                <div className="section-header">
                  <div className="title-left">
                    <span className="pulse-dot yellow"></span>
                    <h2>Kal Ke Admit Cards — Yesterday</h2>
                  </div>
                  <span className="count-badge yellow">{filteredYesterday.length} Released</span>
                </div>
                <div className="cards-grid">
                  {filteredYesterday.map(item => (
                    <JobCard
                      key={item.id}
                      title={item.title}
                      link={item.link}
                      date={item.formattedTime}
                      isPending={item.is_upcoming}
                      links={item.links}
                      department={item.department}
                      hideMeta={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Older Dates Sections */}
            {filteredOlderDates.map(dateKey => (
              <div key={dateKey} className="date-block glass-card">
                <div className="section-header">
                  <div className="title-left">
                    <span className="pulse-dot gray"></span>
                    <h2>Declared on {dateKey}</h2>
                  </div>
                  <span className="count-badge gray">{filteredOlder[dateKey].length} Declared</span>
                </div>
                <div className="cards-grid">
                  {filteredOlder[dateKey].map(item => (
                    <JobCard
                      key={item.id}
                      title={item.title}
                      link={item.link}
                      date={item.formattedDate}
                      isPending={item.is_upcoming}
                      links={item.links}
                      department={item.department}
                      hideMeta={true}
                    />
                  ))}
                </div>
              </div>
            ))}

            {/* Empty State */}
            {!hasTodayCards && !hasYesterdayCards && filteredOlderDates.length === 0 && (
              <div className="empty-results glass-card">
                <CheckSquare size={32} style={{ color: '#64748b' }} />
                <p>Abhi tak koi admit cards publish nahi kiye gaye hain.</p>
              </div>
            )}

            {/* Upcoming Section */}
            {filteredUpcoming.length > 0 && (
              <div className="date-block glass-card upcoming-block">
                <div className="section-header">
                  <div className="title-left">
                    <span className="pulse-dot orange"></span>
                    <h2>Upcoming Admit Cards (Releasing Soon)</h2>
                  </div>
                  <span className="count-badge orange">{filteredUpcoming.length} Expected</span>
                </div>
                <div className="cards-grid">
                  {filteredUpcoming.map(item => (
                    <JobCard
                      key={item.id}
                      title={item.title}
                      link={item.link}
                      date="Expected soon"
                      isPending={true}
                      links={[]}
                      department={item.department}
                      hideMeta={true}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <AdmitCardsSEO />
      </div>

      <style jsx>{`
        .results-container {
          min-height: 100vh;
          background: #0b0f19;
          color: white;
          padding: 2.5rem 1.5rem;
          font-family: 'Outfit', sans-serif;
        }
        .results-content {
          max-width: 1000px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }
        .glass-card {
          background: rgba(30, 41, 59, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 1.5rem;
          backdrop-filter: blur(16px);
          padding: 2rem;
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
        }
        .hero-section {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          background: radial-gradient(circle at top, rgba(59, 130, 246, 0.15) 0%, rgba(30, 41, 59, 0.4) 100%);
        }
        .headline-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: #60a5fa;
          padding: 0.3rem 0.8rem;
          border-radius: 2rem;
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        .main-title {
          font-size: clamp(2rem, 6vw, 3rem);
          font-weight: 800;
          margin: 0;
          line-height: 1.1;
        }
        .text-gradient {
          background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .subtitle {
          color: #94a3b8;
          font-size: 1.05rem;
          margin: 0;
          max-width: 600px;
        }
        .meta-info {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-top: 0.5rem;
          color: #64748b;
          font-size: 0.875rem;
          font-weight: 500;
        }
        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          color: #94a3b8;
          padding: 0.3rem 0.75rem;
          border-radius: 0.5rem;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.8rem;
          transition: all 0.2s;
        }
        .refresh-btn:hover {
          background: rgba(255,255,255,0.08);
          color: white;
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Intro Alert Box */
        .intro-container {
          border-left: 4px solid #ef4444;
          background: rgba(239, 68, 68, 0.03);
        }
        .intro-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .intro-header h3 {
          margin: 0;
          font-size: 1.05rem;
          font-weight: 700;
          color: #f87171;
        }
        .alert-pulse {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ef4444;
          box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
          animation: pulse 1.5s infinite;
        }
        .intro-text {
          margin: 0;
          color: #cbd5e1;
          font-size: 0.95rem;
          line-height: 1.6;
        }

        /* Date Blocks */
        .results-sections-wrapper {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .date-block {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 0.75rem;
        }
        .title-left {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .title-left h2 {
          margin: 0;
          font-size: 1.2rem;
          font-weight: 700;
        }
        .pulse-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .pulse-dot.red {
          background: #ef4444;
          box-shadow: 0 0 8px #ef4444;
          animation: pulse 1.5s infinite;
        }
        .pulse-dot.yellow {
          background: #eab308;
          box-shadow: 0 0 8px #eab308;
          animation: pulse-yellow 1.5s infinite;
        }
        .pulse-dot.gray {
          background: #64748b;
        }
        .pulse-dot.orange {
          background: #f97316;
        }
        .count-badge {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.6rem;
          border-radius: 0.5rem;
          text-transform: uppercase;
        }
        .count-badge.red { background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); }
        .count-badge.yellow { background: rgba(234, 179, 8, 0.1); color: #eab308; border: 1px solid rgba(234, 179, 8, 0.2); }
        .count-badge.gray { background: rgba(100, 116, 139, 0.1); color: #94a3b8; border: 1px solid rgba(100, 116, 139, 0.2); }
        .count-badge.orange { background: rgba(249, 115, 22, 0.1); color: #f97316; border: 1px solid rgba(249, 115, 22, 0.2); }

        /* Result Cards */
        .cards-grid {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .result-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem 1.5rem;
          background: rgba(0, 0, 0, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 0.75rem;
          transition: all 0.25s;
        }
        .result-card:hover {
          transform: translateX(4px);
          background: rgba(59, 130, 246, 0.05);
          border-color: rgba(59, 130, 246, 0.15);
        }
        .card-left {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .result-title {
          margin: 0;
          font-size: 1.025rem;
          font-weight: 600;
          color: #cbd5e1;
          line-height: 1.4;
        }
        .card-meta {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.75rem;
          color: #64748b;
          font-weight: 600;
        }
        .dept-tag {
          background: rgba(255, 255, 255, 0.05);
          padding: 0.1rem 0.4rem;
          border-radius: 0.25rem;
        }
        .time-tag {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        .upcoming-badge {
          background: rgba(249, 115, 22, 0.1);
          color: #f97316;
          border: 1px solid rgba(249, 115, 22, 0.2);
          padding: 0.1rem 0.4rem;
          border-radius: 0.25rem;
        }

        .check-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: #60a5fa;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.85rem;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s;
          cursor: pointer;
        }
        .check-btn:hover:not(.disabled) {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
          box-shadow: 0 0 12px rgba(59, 130, 246, 0.3);
        }
        .check-btn.disabled {
          background: rgba(255,255,255,0.02);
          border-color: rgba(255,255,255,0.05);
          color: #475569;
          cursor: not-allowed;
        }

        /* Upcoming & Empty States */
        .upcoming-block {
          border-color: rgba(249, 115, 22, 0.1);
        }
        .empty-results, .loading-state, .error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          gap: 1rem;
          color: #64748b;
          text-align: center;
        }
        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(255, 255, 255, 0.05);
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        /* FAQ Section */
        .faq-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .faq-main-title {
          font-size: 1.25rem;
          font-weight: 800;
          margin: 0;
          color: white;
        }
        .faq-list {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .faq-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          background: rgba(0,0,0,0.1);
          border: 1px solid rgba(255,255,255,0.02);
          padding: 1.25rem;
          border-radius: 0.75rem;
        }
        .faq-question {
          margin: 0;
          font-size: 1rem;
          font-weight: 700;
          color: #60a5fa;
        }
        .faq-answer {
          margin: 0;
          font-size: 0.925rem;
          color: #94a3b8;
          line-height: 1.6;
        }

        @keyframes pulse {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
        @keyframes pulse-yellow {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(234, 179, 8, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(234, 179, 8, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(234, 179, 8, 0); }
        }

        @media (max-width: 640px) {
          .result-card {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }
          .check-btn {
            justify-content: center;
          }
          .meta-info {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
}
