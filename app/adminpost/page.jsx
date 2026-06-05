'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, CheckCircle, GraduationCap, RefreshCw, CheckCircle2 } from 'lucide-react';
import CategoryList from '@/components/CategoryList';
import { supabase } from '@/lib/supabase';

export default function AdminPost() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [supabaseStatusMap, setSupabaseStatusMap] = useState({});
  const [socialSharesMap, setSocialSharesMap] = useState({});
  const [checkingSupabase, setCheckingSupabase] = useState(false);
  const [countsMap, setCountsMap] = useState({ admitCard: 0, answerKey: 0, result: 0, admission: 0, post: 0, total: 0 });

  const fetchData = async (refresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const url = refresh ? '/api/scrape?type=sitemap&refresh=true' : '/api/scrape?type=sitemap';
      const res = await fetch(url, { cache: 'no-store' });
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      } else {
        setError(json.error || 'Failed to fetch data');
      }
    } catch (err) {
      console.error("Failed to fetch scraped data", err);
      setError("Error connecting to the scraper API");
    } finally {
      setLoading(false);
    }
  };

  const totalLinks = data.reduce((acc, cat) => acc + cat.items.length, 0);
  
  // A post is considered fully synced if it is tracked in Supabase
  const totalSyncedCount = Object.keys(supabaseStatusMap).length;
  const pendingCount = totalLinks - totalSyncedCount;

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (data.length > 0) {
      checkSupabaseBatch();
    }
  }, [data]);

  const checkSupabaseBatch = async () => {
    setCheckingSupabase(true);
    try {
      const res = await fetch('/api/publish');
      const json = await res.json();
      const map = {};
      const sharesMap = {};
      if (json.success) {
        if (json.publishedSlugs) {
          json.publishedSlugs.forEach(slug => {
            const clean = slug.replace(/^\//, '').trim();
            if (clean) map[clean] = true;
          });
        }
        
        if (json.socialShares) {
          json.socialShares.forEach(share => {
            if (share.slug) {
              sharesMap[share.slug] = {
                youtube: share.youtube_link,
                facebook: share.facebook_link,
                instagram: share.instagram_link
              };
            }
          });
        }
        
        setSupabaseStatusMap(map);
        setSocialSharesMap(sharesMap);
        setCountsMap({
          admitCard: json.admitCardSlugs ? json.admitCardSlugs.length : 0,
          answerKey: json.answerKeySlugs ? json.answerKeySlugs.length : 0,
          result: json.resultSlugs ? json.resultSlugs.length : 0,
          admission: json.admissionSlugs ? json.admissionSlugs.length : 0,
          post: json.postSlugs ? json.postSlugs.length : 0,
          total: json.publishedSlugs ? json.publishedSlugs.length : 0
        });
      }
    } catch (err) {
      console.error("Batch Supabase checking failed:", err);
    } finally {
      setCheckingSupabase(false);
    }
  };

  const getIconForCategory = (title) => {
    const t = title.toLowerCase();
    if (t.includes('job') || t.includes('latest')) return <FileText size={18} />;
    if (t.includes('admit card')) return <CheckCircle size={18} />;
    if (t.includes('result')) return <GraduationCap size={18} />;
    if (t.includes('answer key')) return <FileText size={18} />;
    return <Sparkles size={18} />;
  };

  const getColorForCategory = (title) => {
    const t = title.toLowerCase();
    if (t.includes('result')) return 'success';
    if (t.includes('admit card')) return 'warning';
    if (t.includes('answer key')) return 'info';
    if (t.includes('admission')) return 'primary';
    return 'primary';
  };

  const getLinkForCategory = (title) => {
    const t = title.toLowerCase().trim();
    if (t === 'latest jobs') return '/latest-jobs';
    if (t === 'result' || t === 'results') return '/sarkari-result-2026';
    if (t === 'admit card' || t === 'admit cards') return '/admit-cards';
    if (t === 'answer key') return '/answer-key';
    if (t === 'admission') return '/admission';
    return "/" + t.replace(/\s+/g, '-');
  };

  const isBusyChecking = checkingSupabase;

  return (
    <div className="home-container">
      <div className="content">
        <div className="hero-section glass-card">
          <h1 className="title">
            Admin Post <span className="text-gradient">Manager</span>
          </h1>
          <p className="description">
            Managing latest updates from sitemap2.xml
          </p>
          
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-value">{totalLinks}</span>
              <span className="stat-label">Sitemap Links</span>
            </div>
             <div className="stat-card success">
              <span className="stat-value">{totalSyncedCount}</span>
              <span className="stat-label">Added / Synced</span>
              <div className="category-breakdown">
                <div className="breakdown-item">
                  <div className="breakdown-label-group">
                    <span className="breakdown-dot admit"></span>
                    <span className="breakdown-label">Admit Cards:</span>
                  </div>
                  <span className="breakdown-val">{countsMap.admitCard}</span>
                </div>
                <div className="breakdown-item">
                  <div className="breakdown-label-group">
                    <span className="breakdown-dot answer"></span>
                    <span className="breakdown-label">Answer Keys:</span>
                  </div>
                  <span className="breakdown-val">{countsMap.answerKey}</span>
                </div>
                <div className="breakdown-item">
                  <div className="breakdown-label-group">
                    <span className="breakdown-dot result"></span>
                    <span className="breakdown-label">Results:</span>
                  </div>
                  <span className="breakdown-val">{countsMap.result}</span>
                </div>
                <div className="breakdown-item">
                  <div className="breakdown-label-group">
                    <span className="breakdown-dot admission"></span>
                    <span className="breakdown-label">Admissions:</span>
                  </div>
                  <span className="breakdown-val">{countsMap.admission}</span>
                </div>
                <div className="breakdown-item">
                  <div className="breakdown-label-group">
                    <span className="breakdown-dot post"></span>
                    <span className="breakdown-label">Posts:</span>
                  </div>
                  <span className="breakdown-val">{countsMap.post}</span>
                </div>
              </div>
            </div>
            <div className="stat-card warning">
              <span className="stat-value">{pendingCount}</span>
              <span className="stat-label">Pending Updates</span>
            </div>
          </div>

          <button 
            className="sync-btn" 
            onClick={() => { fetchData(true); }}
            disabled={loading || isBusyChecking}
          >
            <RefreshCw size={18} className={loading || isBusyChecking ? 'spin' : ''} />
            {loading ? 'Syncing...' : isBusyChecking ? 'Checking Statuses...' : 'Sync Latest Data'}
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <Sparkles size={32} className="icon-pulse" style={{ color: '#3b82f6' }} />
            <p>Syncing latest updates for you...</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p>Oops, something went wrong:</p>
            <p className="error-message">{error}</p>
          </div>
        ) : (
          <div className="dashboard-grid sitemap-mode">
            {data.map((category, index) => (
              <CategoryList
                key={index}
                title={category.title}
                icon={getIconForCategory(category.title)}
                items={category.items.map(item => {
                  const slug = item.link.startsWith('/') ? item.link.slice(1) : item.link;
                  return {
                    ...item,
                    // Redirect links to the admin detail view
                    link: item.link.startsWith('/') 
                      ? `/adminpost${item.link}` 
                      : item.link,
                    sanityExists: !!supabaseStatusMap[slug],
                    socialShare: socialSharesMap[slug] || null
                  };
                })}
                viewMoreLink={getLinkForCategory(category.title)}
                color={getColorForCategory(category.title)}
              />
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .home-container {
          display: flex;
          flex-direction: column;
          font-family: 'Outfit', sans-serif;
          color: white;
        }

        .content {
          flex: 1;
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }

        .hero-section {
          padding: 3rem 2rem;
          border-radius: 1.5rem;
          margin-bottom: 2rem;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.03);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .title {
          font-size: clamp(2rem, 5vw, 3.5rem);
          line-height: 1.2;
          font-weight: 800;
          margin-bottom: 1rem;
        }

        .text-gradient {
          background: linear-gradient(135deg, #60a5fa 0%, #4f46e5 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .description {
          font-size: 1.125rem;
          color: #94a3b8;
          max-width: 600px;
          margin: 0 auto 1.5rem;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          max-width: 800px;
          margin: 0 auto 2rem;
        }
        
        .stat-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 1.25rem;
          border-radius: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .stat-card .stat-value {
          font-size: 1.75rem;
          font-weight: 800;
          color: white;
        }
        
        .stat-card .stat-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .stat-card.info {
          border-color: rgba(59, 130, 246, 0.3);
          background: rgba(59, 130, 246, 0.05);
        }
        .stat-card.info .stat-value { color: #3b82f6; }
        
        .stat-card.success {
          border-color: rgba(16, 185, 129, 0.3);
          background: rgba(16, 185, 129, 0.05);
        }
        .stat-card.success .stat-value { color: #10b981; }
        
        .stat-card.warning {
          border-color: rgba(245, 158, 11, 0.3);
          background: rgba(245, 158, 11, 0.05);
        }
        .stat-card.warning .stat-value { color: #f59e0b; }

        .category-breakdown {
          margin-top: 0.75rem;
          border-top: 1px solid rgba(16, 185, 129, 0.15);
          padding-top: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .breakdown-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.775rem;
          color: #94a3b8;
        }

        .breakdown-label-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .breakdown-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          display: inline-block;
          box-shadow: 0 0 8px currentColor;
        }

        .breakdown-dot.admit {
          background-color: #f59e0b;
          color: rgba(245, 158, 11, 0.6);
        }

        .breakdown-dot.answer {
          background-color: #3b82f6;
          color: rgba(59, 130, 246, 0.6);
        }

        .breakdown-dot.result {
          background-color: #10b981;
          color: rgba(16, 185, 129, 0.6);
        }

        .breakdown-dot.admission {
          background-color: #14b8a6;
          color: rgba(20, 184, 166, 0.6);
        }

        .breakdown-dot.post {
          background-color: #a855f7;
          color: rgba(168, 85, 247, 0.6);
        }

        .breakdown-val {
          font-weight: 700;
          color: #f8fafc;
          font-variant-numeric: tabular-nums;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          align-items: start;
        }

        .loading-state, .error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          gap: 1rem;
          color: #94a3b8;
          font-size: 1.25rem;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 1.5rem;
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .error-message {
          color: #ef4444;
          font-weight: bold;
        }

        .icon-pulse { animation: pulse 2s infinite; }

        .sync-btn {
          margin-top: 1.5rem;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: #3b82f6;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .sync-btn:hover:not(:disabled) {
          background: #2563eb;
          transform: translateY(-1px);
        }

        .sync-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spin { animation: spin 1s linear infinite; }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }

        .dashboard-grid.sitemap-mode {
          grid-template-columns: 1fr;
          max-width: 900px;
          margin-left: auto;
          margin-right: auto;
        }
        @media (max-width: 1024px) {
          .dashboard-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
          .stats-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .hero-section {
            padding: 2rem 1rem;
          }
        }
      `}</style>
    </div>
  );
}
