'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, CheckCircle, GraduationCap, RefreshCw, CheckCircle2, Bell, ExternalLink, AlertTriangle } from 'lucide-react';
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

  // Sitemap Monitor State
  const [changes, setChanges] = useState([]);
  const [fetchingChanges, setFetchingChanges] = useState(false);
  const [scanningSitemap, setScanningSitemap] = useState(false);
  const [tableMissing, setTableMissing] = useState(false);
  const [changesError, setChangesError] = useState(null);
  const [copied, setCopied] = useState(false);

  const fetchChanges = async () => {
    setFetchingChanges(true);
    setChangesError(null);
    setTableMissing(false);
    try {
      const res = await fetch('/api/sitemap-changes');
      const json = await res.json();
      if (json.success) {
        setChanges(json.changes || []);
      } else if (json.code === 'TABLE_MISSING') {
        setTableMissing(true);
      } else {
        setChangesError(json.error || 'Failed to fetch sitemap changes');
      }
    } catch (err) {
      console.error("Failed to fetch changes", err);
      setChangesError("Error connecting to changes API");
    } finally {
      setFetchingChanges(false);
    }
  };

  const handleScanSitemap = async () => {
    setScanningSitemap(true);
    try {
      const res = await fetch('/api/cron/daily-summary?manual=true');
      const json = await res.json();
      if (json.success) {
        alert(`Scan complete! Seed run = ${json.seed ? 'Yes' : 'No'}. Changes detected = ${json.updates} (New: ${json.newCount}, Modified: ${json.modifiedCount})`);
        fetchChanges();
      } else if (json.code === 'TABLE_MISSING') {
        setTableMissing(true);
      } else {
        alert(`Scan failed: ${json.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Error scanning sitemap");
    } finally {
      setScanningSitemap(false);
    }
  };

  const handleAcknowledge = async (id) => {
    try {
      const res = await fetch('/api/sitemap-changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [id] })
      });
      const json = await res.json();
      if (json.success) {
        setChanges(prev => prev.filter(c => c.id !== id));
      } else {
        alert(`Failed to acknowledge change: ${json.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Error acknowledging change");
    }
  };

  const handleAcknowledgeAll = async () => {
    if (!confirm("Are you sure you want to acknowledge all changes?")) return;
    try {
      const res = await fetch('/api/sitemap-changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acknowledgeAll: true })
      });
      const json = await res.json();
      if (json.success) {
        setChanges([]);
      } else {
        alert(`Failed to acknowledge changes: ${json.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Error acknowledging changes");
    }
  };

  const handleCopySQL = () => {
    const sqlText = `-- Run this in your Supabase SQL Editor:
CREATE TABLE IF NOT EXISTS public.sitemap_tracker (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    url text UNIQUE NOT NULL,
    images_count integer DEFAULT 0,
    last_mod timestamp WITH time zone,
    created_at timestamp WITH time zone DEFAULT now(),
    updated_at timestamp WITH time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sitemap_changes (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    url text NOT NULL,
    change_type text NOT NULL,
    old_last_mod timestamp WITH time zone,
    new_last_mod timestamp WITH time zone,
    old_images_count integer,
    new_images_count integer,
    detected_at timestamp WITH time zone DEFAULT now(),
    acknowledged boolean DEFAULT false
);

CREATE INDEX IF NOT EXISTS sitemap_tracker_url_idx ON public.sitemap_tracker (url);
CREATE INDEX IF NOT EXISTS sitemap_changes_acknowledged_idx ON public.sitemap_changes (acknowledged);`;
    
    navigator.clipboard.writeText(sqlText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
  };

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
    fetchChanges();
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

        {/* Sitemap Live Monitor & Alerts */}
        <div className="sitemap-monitor-section glass-card">
          <div className="section-header-row">
            <h2 className="section-title">
              <Bell size={22} className="bell-icon" /> Sitemap Live Monitor
            </h2>
            <div className="header-actions">
              {changes.length > 0 && (
                <button className="ack-all-btn" onClick={handleAcknowledgeAll}>
                  <CheckCircle2 size={16} /> Acknowledge All
                </button>
              )}
              <button 
                className="scan-btn" 
                onClick={handleScanSitemap}
                disabled={scanningSitemap}
              >
                <RefreshCw size={16} className={scanningSitemap ? 'spin' : ''} />
                {scanningSitemap ? 'Scanning Sitemap...' : 'Scan Sitemap Live'}
              </button>
            </div>
          </div>
          
          <p className="section-sub">
            Track daily additions or updates in the primary sitemaps.
          </p>

          {tableMissing ? (
            <div className="setup-alert warning">
              <div className="setup-alert-title">
                <AlertTriangle size={18} /> Supabase Tables Required
              </div>
              <p>
                To enable sitemap change tracking, you need to create the required tables in your Supabase database. Run this query in the Supabase SQL Editor:
              </p>
              <div className="sql-code-container">
                <pre>
{`CREATE TABLE IF NOT EXISTS public.sitemap_tracker (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    url text UNIQUE NOT NULL,
    images_count integer DEFAULT 0,
    last_mod timestamp WITH time zone,
    created_at timestamp WITH time zone DEFAULT now(),
    updated_at timestamp WITH time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sitemap_changes (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    url text NOT NULL,
    change_type text NOT NULL,
    old_last_mod timestamp WITH time zone,
    new_last_mod timestamp WITH time zone,
    old_images_count integer,
    new_images_count integer,
    detected_at timestamp WITH time zone DEFAULT now(),
    acknowledged boolean DEFAULT false
);

CREATE INDEX IF NOT EXISTS sitemap_tracker_url_idx ON public.sitemap_tracker (url);
CREATE INDEX IF NOT EXISTS sitemap_changes_acknowledged_idx ON public.sitemap_changes (acknowledged);`}
                </pre>
                <button className="copy-sql-btn" onClick={handleCopySQL}>
                  {copied ? 'Copied!' : 'Copy SQL'}
                </button>
              </div>
            </div>
          ) : fetchingChanges ? (
            <div className="sitemap-loading">
              <RefreshCw size={24} className="spin" />
              <span>Fetching sitemap changes...</span>
            </div>
          ) : changesError ? (
            <div className="setup-alert error">
              <p>Failed to load sitemap changes: {changesError}</p>
              <button className="retry-btn" onClick={fetchChanges}>Retry</button>
            </div>
          ) : changes.length === 0 ? (
            <div className="empty-changes-state">
              <CheckCircle size={24} style={{ color: '#10b981' }} />
              <p>All sitemap URLs are up to date. No new or modified changes detected.</p>
            </div>
          ) : (
            <div className="changes-table-container">
              <table className="changes-table">
                <thead>
                  <tr>
                    <th>URL / Page Title</th>
                    <th>Status</th>
                    <th>Images Count</th>
                    <th>Last Modified (UTC)</th>
                    <th>Detected</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {changes.map((change) => {
                    const cleanUrl = change.url.replace(/\/$/, '');
                    const slug = cleanUrl.split('/').pop() || '';
                    const title = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    
                    return (
                      <tr key={change.id}>
                        <td>
                          <div className="url-cell">
                            <span className="url-title" title={change.url}>{title}</span>
                            <a href={change.url} target="_blank" rel="noopener noreferrer" className="url-link-btn" title="Open post sitemap link">
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${change.change_type}`}>
                            {change.change_type}
                          </span>
                        </td>
                        <td>
                          {change.change_type === 'modified' ? (
                            <span className="diff-val">
                              {change.old_images_count || 0} ➔ <strong>{change.new_images_count || 0}</strong>
                            </span>
                          ) : (
                            <span className="single-val">{change.new_images_count || 0} images</span>
                          )}
                        </td>
                        <td>
                          {change.change_type === 'modified' ? (
                            <div className="date-diff">
                              <span className="old-date">{formatDate(change.old_last_mod)}</span>
                              <span className="arrow-separator">➔</span>
                              <span className="new-date"><strong>{formatDate(change.new_last_mod)}</strong></span>
                            </div>
                          ) : (
                            <span className="single-val">{formatDate(change.new_last_mod)}</span>
                          )}
                        </td>
                        <td>
                          <span className="date-cell" title={new Date(change.detected_at).toLocaleString()}>
                            {new Date(change.detected_at).toLocaleDateString('en-GB')}
                          </span>
                        </td>
                        <td>
                          <button className="acknowledge-btn" onClick={() => handleAcknowledge(change.id)}>
                            Acknowledge
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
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
        .sitemap-monitor-section {
          padding: 2rem;
          border-radius: 1.5rem;
          margin-bottom: 2rem;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.02);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .section-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }
        
        .section-title {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #f8fafc;
        }
        
        .bell-icon {
          color: #f59e0b;
          animation: swing 2s infinite ease-in-out;
          transform-origin: top center;
        }
        
        @keyframes swing {
          0%, 100% { transform: rotate(0); }
          20% { transform: rotate(15deg); }
          40% { transform: rotate(-10deg); }
          60% { transform: rotate(5deg); }
          80% { transform: rotate(-5deg); }
        }

        .section-sub {
          font-size: 0.9rem;
          color: #94a3b8;
          margin: 0 0 1.5rem 0;
        }
        
        .header-actions {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }
        
        .scan-btn, .ack-all-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid transparent;
        }
        
        .scan-btn {
          background: rgba(59, 130, 246, 0.15);
          color: #60a5fa;
          border-color: rgba(59, 130, 246, 0.3);
        }
        
        .scan-btn:hover:not(:disabled) {
          background: rgba(59, 130, 246, 0.25);
          transform: translateY(-1px);
        }
        
        .ack-all-btn {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          border-color: rgba(16, 185, 129, 0.3);
        }
        
        .ack-all-btn:hover {
          background: rgba(16, 185, 129, 0.25);
          transform: translateY(-1px);
        }
        
        .setup-alert {
          padding: 1.25rem;
          border-radius: 1rem;
          margin-bottom: 1rem;
          border: 1px solid transparent;
          font-size: 0.925rem;
          line-height: 1.5;
          text-align: left;
        }
        
        .setup-alert.warning {
          background: rgba(245, 158, 11, 0.08);
          border-color: rgba(245, 158, 11, 0.25);
          color: #cbd5e1;
        }
        
        .setup-alert-title {
          font-weight: 700;
          font-size: 1.1rem;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .setup-alert.warning .setup-alert-title {
          color: #f59e0b;
        }
        
        .sql-code-container {
          position: relative;
          margin-top: 1rem;
          border-radius: 0.75rem;
          background: rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
          overflow: hidden;
        }
        
        .sql-code-container pre {
          padding: 1rem;
          margin: 0;
          overflow-x: auto;
          font-family: 'Fira Code', monospace, Courier;
          font-size: 0.8rem;
          color: #a7f3d0;
          max-height: 250px;
        }
        
        .copy-sql-btn {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          background: #3b82f6;
          border: none;
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .copy-sql-btn:hover {
          background: #2563eb;
        }
        
        .sitemap-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 3rem;
          color: #94a3b8;
        }
        
        .empty-changes-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2.5rem;
          background: rgba(16, 185, 129, 0.03);
          border: 1px dashed rgba(16, 185, 129, 0.2);
          border-radius: 1rem;
          text-align: center;
          gap: 0.75rem;
          color: #94a3b8;
          font-size: 0.95rem;
        }
        
        .changes-table-container {
          overflow-x: auto;
          border-radius: 0.75rem;
          border: 1px solid rgba(255, 255, 255, 0.06);
          background: rgba(0, 0, 0, 0.2);
        }
        
        .changes-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.9rem;
        }
        
        .changes-table th, .changes-table td {
          padding: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        
        .changes-table th {
          background: rgba(255, 255, 255, 0.03);
          color: #94a3b8;
          font-weight: 600;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .changes-table tr:hover td {
          background: rgba(255, 255, 255, 0.01);
        }
        
        .url-cell {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          max-width: 280px;
        }
        
        .url-title {
          font-weight: 600;
          color: #f1f5f9;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .url-link-btn {
          color: #60a5fa;
          opacity: 0.7;
          display: inline-flex;
          align-items: center;
          transition: opacity 0.2s;
        }
        
        .url-link-btn:hover {
          opacity: 1;
        }
        
        .status-badge {
          display: inline-block;
          padding: 0.15rem 0.5rem;
          border-radius: 0.25rem;
          font-size: 0.725rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        
        .status-badge.new {
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          border: 1px solid rgba(16, 185, 129, 0.25);
        }
        
        .status-badge.modified {
          background: rgba(245, 158, 11, 0.15);
          color: #fbbf24;
          border: 1px solid rgba(245, 158, 11, 0.25);
        }
        
        .diff-val {
          font-size: 0.85rem;
          color: #94a3b8;
        }
        
        .diff-val strong {
          color: #f1f5f9;
        }
        
        .single-val {
          color: #e2e8f0;
        }
        
        .date-diff {
          display: flex;
          flex-direction: column;
          font-size: 0.775rem;
          line-height: 1.3;
        }
        
        .old-date {
          color: #64748b;
          text-decoration: line-through;
        }
        
        .arrow-separator {
          color: #475569;
          margin: 0.1rem 0;
          font-size: 0.7rem;
        }
        
        .new-date strong {
          color: #fbbf24;
        }
        
        .date-cell {
          font-size: 0.825rem;
          color: #cbd5e1;
        }
        
        .acknowledge-btn {
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.2);
          padding: 0.35rem 0.75rem;
          border-radius: 0.375rem;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .acknowledge-btn:hover {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }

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
