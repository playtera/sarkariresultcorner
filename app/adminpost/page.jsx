'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Globe,
  Sparkles,
  Zap,
  FileText,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  RefreshCw,
  Search,
  ArrowRight,
  ShieldCheck,
  Calendar,
  AlertCircle,
  PlusCircle,
  LayoutGrid,
  Radio,
  Clock,
  CheckCircle2,
  Edit3,
  Eye,
  Award
} from 'lucide-react';

export default function AdminPostPage() {
  const [activeTab, setActiveTab] = useState('scraper'); // 'scraper', 'direct', 'long', 'longposts', 'manage'
  const [notification, setNotification] = useState(null);

  // Scraper State
  const [feedMode, setFeedMode] = useState('sitemap'); // 'sitemap' or 'categories'
  const [sitemapItems, setSitemapItems] = useState([]);
  const [sitemapTodayCount, setSitemapTodayCount] = useState(0);
  const [categoryFeedData, setCategoryFeedData] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [targetInput, setTargetInput] = useState('');
  const [scrapingTarget, setScrapingTarget] = useState(false);
  const [scrapedResult, setScrapedResult] = useState(null);
  const [copiedState, setCopiedState] = useState('');

  // Sitemap Filters
  const [sitemapFilter, setSitemapFilter] = useState('all'); // 'all', 'today', 'unposted', 'job', 'result', 'admit-card', 'answer-key'
  const [sitemapSearch, setSitemapSearch] = useState('');

  // Non-Trending Direct Post Form State
  const [directForm, setDirectForm] = useState({
    title: '',
    slug: '',
    sourceSlug: '',
    category: 'job',
    directUrl: '',
    notificationUrl: '',
    officialWebsite: '',
    importantLinks: [],
    shortDetail: '',
    department: '',
    lastDate: '',
    startDate: '',
    feeLastDate: '',
    examDate: '',
    fees: null,
    ageLimit: null,
    totalPosts: '',
    vacancies: []
  });
  const [savingDirect, setSavingDirect] = useState(false);
  const [lastSavedQuickSlug, setLastSavedQuickSlug] = useState(null);

  // Long Post Form State
  const [longForm, setLongForm] = useState({
    title: '',
    slug: '',
    sourceSlug: '',
    category: 'job',
    markdown: ''
  });
  const [savingLong, setSavingLong] = useState(false);

  // Manage Posts State
  const [postsList, setPostsList] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [searchPostQuery, setSearchPostQuery] = useState('');
  const [manageTypeFilter, setManageTypeFilter] = useState('all'); // 'all', 'long', 'short'
  const [searchLongQuery, setSearchLongQuery] = useState('');

  const showToast = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Fetch Live Feed (Sitemap or Categories)
  const fetchFeed = async (mode = feedMode) => {
    setLoadingFeed(true);
    try {
      if (mode === 'sitemap') {
        const res = await fetch('/api/admin/scrape?type=sitemap');
        const data = await res.json();
        if (data.success) {
          setSitemapItems(data.items || []);
          setSitemapTodayCount(data.todayCount || 0);
        } else {
          showToast(data.error || 'Failed to fetch sitemap updates', 'error');
        }
      } else {
        const res = await fetch('/api/admin/scrape?type=categories');
        const data = await res.json();
        if (data.success) {
          setCategoryFeedData(data.categories || []);
        } else {
          showToast(data.error || 'Failed to fetch category feed', 'error');
        }
      }
    } catch (e) {
      showToast('Error connecting to feed: ' + e.message, 'error');
    } finally {
      setLoadingFeed(false);
    }
  };

  // Scrape single target URL or slug
  const handleScrapeTarget = async (urlOrSlug) => {
    const query = urlOrSlug || targetInput;
    if (!query) {
      showToast('Please enter a URL or slug to scrape', 'error');
      return;
    }

    setScrapingTarget(true);
    setScrapedResult(null);
    try {
      const res = await fetch(`/api/admin/scrape?target=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data.success) {
        setScrapedResult(data);
        const cleanTitle = data.title || '';
        const suggestedSlug = cleanTitle
          ? cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 65)
          : (data.sourceSlug || '');

        const ext = data.extractedDetails || {};
        const applyLink = ext.applyOnlineLink || data.importantLinks?.find(l => 
          l.label.toLowerCase().includes('apply') || l.label.toLowerCase().includes('form')
        )?.url || data.importantLinks?.[0]?.url || data.targetUrl || '';

        const notificationLink = ext.notificationLink || data.importantLinks?.find(l => 
          l.label.toLowerCase().includes('notification') || l.label.toLowerCase().includes('pdf') || l.label.toLowerCase().includes('advt')
        )?.url || '';

        const websiteLink = ext.officialWebsite || data.importantLinks?.find(l => 
          l.label.toLowerCase().includes('website') || l.label.toLowerCase().includes('official') || l.label.toLowerCase().includes('portal')
        )?.url || '';

        const shortDetailSummary = `${ext.totalPosts ? ext.totalPosts + ' Posts | ' : ''}${ext.vacancyRows?.[0]?.eligibility ? ext.vacancyRows[0].eligibility.slice(0, 50) + ' | ' : ''}${ext.age?.rawText ? ext.age.rawText + ' | ' : ''}${ext.dates?.lastDate ? 'Last Date: ' + ext.dates.lastDate : 'Apply Online'}`;

        // Pre-fill both form tabs with extracted details
        setDirectForm(prev => ({
          ...prev,
          title: cleanTitle,
          slug: suggestedSlug,
          sourceSlug: data.sourceSlug || '',
          category: data.category || prev.category || 'job',
          department: ext.department || prev.department || '',
          lastDate: ext.dates?.lastDate || prev.lastDate || '',
          startDate: ext.dates?.startDate || '',
          feeLastDate: ext.dates?.feeLastDate || '',
          examDate: ext.dates?.examDate || '',
          fees: ext.fees || null,
          ageLimit: ext.age || null,
          totalPosts: ext.totalPosts || '',
          vacancies: ext.vacancyRows || [],
          directUrl: applyLink,
          notificationUrl: notificationLink,
          officialWebsite: websiteLink,
          importantLinks: data.importantLinks || [],
          shortDetail: shortDetailSummary || `${cleanTitle} - Check notification & apply online.`
        }));
        setLongForm(prev => ({
          ...prev,
          title: cleanTitle,
          slug: suggestedSlug,
          sourceSlug: data.sourceSlug || '',
          markdown: data.promptLong || ''
        }));
        showToast('Successfully extracted details from source!');
        // Smooth scroll to scraped results preview
        window.scrollTo({ top: 120, behavior: 'smooth' });
      } else {
        showToast(data.error || 'Failed to extract content', 'error');
      }
    } catch (e) {
      showToast('Scraping error: ' + e.message, 'error');
    } finally {
      setScrapingTarget(false);
    }
  };

  // Copy helper
  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(key);
      showToast('Copied to clipboard! Ready to paste into AI.');
      setTimeout(() => setCopiedState(''), 3000);
    } catch (e) {
      showToast('Could not copy to clipboard', 'error');
    }
  };

  // Fetch all posts for Manage tab
  const fetchPosts = async () => {
    setLoadingPosts(true);
    try {
      const res = await fetch('/api/admin/posts');
      const data = await res.json();
      if (data.success) {
        setPostsList(data.posts || []);
      } else {
        showToast(data.error || 'Failed to fetch posts', 'error');
      }
    } catch (e) {
      showToast('Error loading posts: ' + e.message, 'error');
    } finally {
      setLoadingPosts(false);
    }
  };

  // Load existing long post into MDX editor
  const handleEditLongPost = async (slug) => {
    try {
      showToast(`Loading "${slug}" into MDX editor...`);
      const res = await fetch(`/api/admin/posts?slug=${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (data.success && data.post) {
        setLongForm({
          title: data.post.title || '',
          slug: data.post.slug || slug,
          sourceSlug: data.post.sourceSlug || '',
          category: data.post.category || 'job',
          markdown: data.post.rawContent || ''
        });
        setActiveTab('long');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast(`Loaded "${slug}" into Long Post editor!`);
      } else {
        showToast(data.error || 'Failed to load post content', 'error');
      }
    } catch (e) {
      showToast('Error loading post: ' + e.message, 'error');
    }
  };

  // Save Direct Link Post
  const handleSaveDirect = async (e) => {
    e.preventDefault();
    if (!directForm.title || !directForm.directUrl) {
      showToast('Title and Direct URL are required', 'error');
      return;
    }

    setSavingDirect(true);
    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'direct',
          ...directForm
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Non-Trending post "${directForm.title}" published! Live on home page.`);
        setDirectForm({
          title: '',
          slug: '',
          sourceSlug: '',
          category: 'job',
          directUrl: '',
          notificationUrl: '',
          officialWebsite: '',
          importantLinks: [],
          shortDetail: '',
          department: '',
          lastDate: '',
          startDate: '',
          feeLastDate: '',
          examDate: '',
          fees: null,
          ageLimit: null,
          totalPosts: '',
          vacancies: []
        });
        fetchPosts();
        fetchFeed();
      } else {
        showToast(data.error || 'Failed to save post', 'error');
      }
    } catch (e) {
      showToast('Error saving: ' + e.message, 'error');
    } finally {
      setSavingDirect(false);
    }
  };

  // 1-Click Save Short Post directly from Scraped Result Box
  const handleQuickSaveShortPost = async () => {
    if (!directForm.title || !directForm.directUrl) {
      showToast('Title and Direct URL are required to publish', 'error');
      return;
    }

    setSavingDirect(true);
    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'direct',
          ...directForm
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`🎉 Short Post "${directForm.title}" Published Successfully!`);
        setLastSavedQuickSlug(directForm.slug);
        fetchPosts();
        fetchFeed(feedMode);
      } else {
        showToast(data.error || 'Failed to save short post', 'error');
      }
    } catch (e) {
      showToast('Error saving: ' + e.message, 'error');
    } finally {
      setSavingDirect(false);
    }
  };

  // Save Long MDX Post
  const handleSaveLong = async (e) => {
    e.preventDefault();
    if (!longForm.markdown) {
      showToast('Markdown content is required', 'error');
      return;
    }

    setSavingLong(true);
    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'markdown',
          slug: longForm.slug,
          sourceSlug: longForm.sourceSlug,
          markdown: longForm.markdown
        })
      });
      const data = await res.json();
      if (data.success) {
        const msg = data.replacedOldShortSlug 
          ? `🎉 Long article published! Old short post "${data.replacedOldShortSlug}" was automatically replaced.`
          : `🎉 Long article published successfully!`;
        showToast(msg);
        setLongForm({ title: '', slug: '', sourceSlug: '', category: 'job', markdown: '' });
        fetchPosts();
        fetchFeed();
      } else {
        showToast(data.error || 'Failed to save post', 'error');
      }
    } catch (e) {
      showToast('Error saving: ' + e.message, 'error');
    } finally {
      setSavingLong(false);
    }
  };

  // Delete Post
  const handleDeletePost = async (slug) => {
    if (!confirm(`Are you sure you want to delete post "${slug}"?`)) return;

    try {
      const res = await fetch(`/api/admin/posts?slug=${encodeURIComponent(slug)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Post deleted`);
        setPostsList(prev => prev.filter(p => p.slug !== slug));
        fetchFeed();
      } else {
        showToast(data.error || 'Failed to delete', 'error');
      }
    } catch (e) {
      showToast('Delete error: ' + e.message, 'error');
    }
  };

  useEffect(() => {
    fetchFeed('sitemap');
    fetchPosts();
  }, []);

  // Filtered Sitemap items
  const filteredSitemapItems = sitemapItems.filter(item => {
    // Search query match
    const q = sitemapSearch.toLowerCase().trim();
    const matchesQuery = !q || item.title?.toLowerCase().includes(q) || item.slug?.toLowerCase().includes(q);

    if (!matchesQuery) return false;

    // Category / State filter
    if (sitemapFilter === 'today') return item.isToday;
    if (sitemapFilter === 'unposted') return !item.isAlreadyPublished;
    if (sitemapFilter === 'job') return item.category === 'job';
    if (sitemapFilter === 'result') return item.category === 'result';
    if (sitemapFilter === 'admit-card') return item.category === 'admit-card';
    if (sitemapFilter === 'answer-key') return item.category === 'answer-key';

    return true;
  });

  const longPosts = postsList.filter(p => p.isLongPost);
  const shortPosts = postsList.filter(p => !p.isLongPost);
  const longPostsCount = longPosts.length;
  const shortPostsCount = shortPosts.length;

  const filteredLongPosts = longPosts.filter(p => {
    const q = searchLongQuery.toLowerCase().trim();
    return (
      !q ||
      p.title?.toLowerCase().includes(q) ||
      p.slug?.toLowerCase().includes(q) ||
      p.sourceSlug?.toLowerCase().includes(q) ||
      p.department?.toLowerCase().includes(q)
    );
  });

  const filteredPostsList = postsList.filter(p => {
    if (manageTypeFilter === 'long' && !p.isLongPost) return false;
    if (manageTypeFilter === 'short' && p.isLongPost) return false;

    const q = searchPostQuery.toLowerCase().trim();
    return (
      !q ||
      p.title?.toLowerCase().includes(q) ||
      p.slug?.toLowerCase().includes(q) ||
      p.sourceSlug?.toLowerCase().includes(q) ||
      p.department?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 animate-bounce ${
          notification.type === 'error'
            ? 'bg-danger/20 border-danger text-danger'
            : 'bg-success/20 border-success text-success'
        }`}>
          {notification.type === 'error' ? <AlertCircle size={18} /> : <Check size={18} />}
          {notification.msg}
        </div>
      )}

      {/* Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 text-primary flex items-center justify-center font-black">
              ⚡
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground">Sarkari Result Admin Center</h1>
              <p className="text-[11px] text-foreground-muted">Live Sitemap Feed, Scraper & Post Creator</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-card hover:border-primary text-foreground flex items-center gap-1 transition-colors"
            >
              View Site <ExternalLink size={12} />
            </Link>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-border bg-card-light/50">
        <div className="container mx-auto px-4 flex items-center gap-2 overflow-x-auto py-2">
          <button
            onClick={() => setActiveTab('scraper')}
            className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
              activeTab === 'scraper'
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground-muted hover:text-foreground hover:bg-card'
            }`}
          >
            <Radio size={15} className="animate-pulse text-danger" /> Live Sitemap Stream ({sitemapTodayCount} Today)
          </button>

          <button
            onClick={() => setActiveTab('direct')}
            className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
              activeTab === 'direct'
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground-muted hover:text-foreground hover:bg-card'
            }`}
          >
            <Zap size={15} className="text-warning" /> ⚡ Short Post (Direct / Quick View)
          </button>

          <button
            onClick={() => setActiveTab('long')}
            className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
              activeTab === 'long'
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground-muted hover:text-foreground hover:bg-card'
            }`}
          >
            <FileText size={15} /> Long SEO Post (Full MDX)
          </button>

          <button
            onClick={() => {
              setActiveTab('longposts');
              fetchPosts();
            }}
            className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
              activeTab === 'longposts'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-foreground-muted hover:text-foreground hover:bg-card'
            }`}
          >
            <Sparkles size={15} className={activeTab === 'longposts' ? 'text-white' : 'text-amber-500'} /> 🏆 Long Pillar Posts ({longPostsCount})
          </button>

          <button
            onClick={() => {
              setActiveTab('manage');
              fetchPosts();
            }}
            className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl transition-all ${
              activeTab === 'manage'
                ? 'bg-primary text-white shadow-sm'
                : 'text-foreground-muted hover:text-foreground hover:bg-card'
            }`}
          >
            <LayoutGrid size={15} /> Manage All Posts ({postsList.length})
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="container mx-auto px-4 py-6 flex-grow">
        
        {/* ========================================================================= */}
        {/* TAB 1: LIVE SITEMAP STREAM & SCRAPER */}
        {/* ========================================================================= */}
        {activeTab === 'scraper' && (
          <div className="flex flex-col gap-6">
            
            {/* Custom URL or Slug Scraper Bar */}
            <div className="bg-card p-5 rounded-2xl border border-border shadow-sm flex flex-col md:flex-row gap-3 items-center">
              <div className="relative flex-1 w-full">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground-soft" />
                <input
                  type="text"
                  placeholder="Direct Scrape: Paste any URL or slug (e.g. ssc-chsl-sep-2026 or https://...)"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScrapeTarget()}
                  className="w-full bg-card-light border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <button
                onClick={() => handleScrapeTarget()}
                disabled={scrapingTarget}
                className="w-full md:w-auto px-6 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {scrapingTarget ? <RefreshCw className="animate-spin" size={15} /> : <Sparkles size={15} />}
                Scrape & Extract Details
              </button>
            </div>

            {/* Scraped Result Panel (if active) */}
            {scrapedResult && (
              <div className="bg-card p-6 rounded-2xl border border-primary/40 shadow-md flex flex-col gap-4 animate-in fade-in">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">
                        Scraped Success
                      </span>
                      {scrapedResult.sourceSlug && (
                        <span className="text-[10px] font-mono font-bold bg-card-light text-foreground-soft px-2 py-0.5 rounded border border-border">
                          Source Slug: <strong className="text-primary">{scrapedResult.sourceSlug}</strong>
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-foreground mt-1.5">{scrapedResult.title}</h3>
                    <p className="text-xs text-foreground-muted truncate max-w-xl">{scrapedResult.targetUrl}</p>
                  </div>
                  
                  {/* Action Copy Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(scrapedResult.rawText, 'raw')}
                      className="text-xs font-semibold px-3 py-2 rounded-xl border border-border bg-card-light hover:bg-card text-foreground flex items-center gap-1.5"
                    >
                      {copiedState === 'raw' ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                      Copy Raw Info
                    </button>

                    <button
                      onClick={() => copyToClipboard(scrapedResult.promptShort, 'short')}
                      className="text-xs font-bold px-3 py-2 rounded-xl bg-warning/20 border border-warning/40 text-warning hover:bg-warning/30 flex items-center gap-1.5"
                    >
                      {copiedState === 'short' ? <Check size={14} className="text-success" /> : <Zap size={14} />}
                      ⚡ Copy Non-Trending Prompt
                    </button>

                    <button
                      onClick={() => copyToClipboard(scrapedResult.promptLong, 'long')}
                      className="text-xs font-bold px-3 py-2 rounded-xl bg-primary text-white hover:opacity-90 flex items-center gap-1.5 shadow-sm"
                    >
                      {copiedState === 'long' ? <Check size={14} className="text-white" /> : <Sparkles size={14} />}
                      🤖 Copy Long Post Prompt
                    </button>
                  </div>
                </div>

                {/* 1-CLICK SHORT POST DIRECT SAVE HERO BOX */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/20 via-primary/10 to-primary/5 border-2 border-emerald-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
                        <Zap size={11} /> 1-Click Short Post Ready
                      </span>
                      <h4 className="text-sm font-extrabold text-foreground">
                        Save as Short Post (No AI Required!)
                      </h4>
                    </div>
                    <p className="text-xs text-foreground-muted mt-1">
                      Title, Apply Link, Notification PDF, and Official Website auto-extracted. Click to publish live immediately on <strong className="text-primary font-mono">/viewjob</strong>!
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
                    <button
                      onClick={handleQuickSaveShortPost}
                      disabled={savingDirect}
                      className="flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-extrabold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all hover:scale-105 disabled:opacity-50"
                    >
                      {savingDirect ? <RefreshCw size={15} className="animate-spin" /> : <Zap size={15} />}
                      🚀 Save & Publish Short Post Now!
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('direct');
                        window.scrollTo({ top: 300, behavior: 'smooth' });
                      }}
                      className="flex-1 sm:flex-none bg-card hover:bg-card-light border border-border text-foreground font-bold text-xs py-3 px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                      title="Open full form to edit title, slug, or dates"
                    >
                      ✏️ Edit First
                    </button>
                  </div>
                </div>

                {/* Last Published Success Alert */}
                {lastSavedQuickSlug && (
                  <div className="p-4 rounded-xl bg-success/15 border-2 border-success/40 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={22} className="text-success flex-shrink-0" />
                      <div>
                        <h5 className="text-xs font-bold text-success flex items-center gap-1.5">
                          🎉 Short Post is Now LIVE on Your Site!
                        </h5>
                        <p className="text-[11px] text-foreground-muted font-mono">
                          Live Slug: <strong className="text-foreground font-bold">/{lastSavedQuickSlug}</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <a
                        href={`/viewjob#${lastSavedQuickSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <ExternalLink size={13} /> View on /viewjob
                      </a>
                      <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-card hover:bg-card-light border border-border text-foreground text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all"
                      >
                        Home Page
                      </a>
                    </div>
                  </div>
                )}

                {/* Important Links Found */}
                {scrapedResult.importantLinks?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-foreground-muted mb-2 uppercase tracking-wider">
                      Extracted Official Links ({scrapedResult.importantLinks.length})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {scrapedResult.importantLinks.map((link, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl border border-border bg-card-light flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-foreground truncate">{link.label}</span>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline flex-shrink-0"
                            title="Open Link"
                          >
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Clean Raw Preview */}
                <div>
                  <h4 className="text-xs font-bold text-foreground-muted mb-2 uppercase tracking-wider">Clean Extracted Text Preview</h4>
                  <pre className="bg-background/80 p-4 rounded-xl border border-border text-xs text-foreground-soft font-mono max-h-48 overflow-y-auto whitespace-pre-wrap">
                    {scrapedResult.rawText}
                  </pre>
                </div>
              </div>
            )}

            {/* SITEMAP FEED CONTROLS & FILTERS */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                      <Radio size={16} className="text-danger animate-pulse" />
                      Live Source Updates (Real-Time Sitemap)
                    </h2>
                    {sitemapTodayCount > 0 && (
                      <span className="bg-danger text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                        {sitemapTodayCount} New Today
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-foreground-muted">
                    Sorted chronologically by last modified timestamp — Har naya upload ya update sabse pehle dikhega!
                  </p>
                </div>

                {/* Mode Switch & Refresh */}
                <div className="flex items-center gap-2">
                  <div className="bg-card border border-border rounded-xl p-1 flex">
                    <button
                      onClick={() => {
                        setFeedMode('sitemap');
                        fetchFeed('sitemap');
                      }}
                      className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors ${
                        feedMode === 'sitemap' ? 'bg-primary text-white' : 'text-foreground-muted hover:text-foreground'
                      }`}
                    >
                      📡 Sitemap Stream
                    </button>
                    <button
                      onClick={() => {
                        setFeedMode('categories');
                        fetchFeed('categories');
                      }}
                      className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors ${
                        feedMode === 'categories' ? 'bg-primary text-white' : 'text-foreground-muted hover:text-foreground'
                      }`}
                    >
                      📑 Category Grid
                    </button>
                  </div>

                  <button
                    onClick={() => fetchFeed(feedMode)}
                    disabled={loadingFeed}
                    className="text-xs font-semibold px-3 py-2 rounded-xl border border-border bg-card hover:bg-card-light text-foreground flex items-center gap-1.5"
                    title="Refresh Feed"
                  >
                    <RefreshCw size={13} className={loadingFeed ? 'animate-spin' : ''} />
                  </button>
                </div>
              </div>

              {/* Sitemap Filters & Search Bar */}
              {feedMode === 'sitemap' && (
                <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-card p-3 rounded-2xl border border-border">
                  {/* Category / Status Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                    {[
                      { id: 'all', label: 'All Updates' },
                      { id: 'today', label: `🔥 Today (${sitemapTodayCount})` },
                      { id: 'unposted', label: '🆕 Not in Site Yet' },
                      { id: 'job', label: 'Jobs' },
                      { id: 'result', label: 'Results' },
                      { id: 'admit-card', label: 'Admit Cards' },
                      { id: 'answer-key', label: 'Answer Keys' }
                    ].map(f => (
                      <button
                        key={f.id}
                        onClick={() => setSitemapFilter(f.id)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                          sitemapFilter === f.id
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-card-light text-foreground-muted hover:text-foreground border border-border/50'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Search in Sitemap */}
                  <div className="relative w-full md:w-64">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-soft" />
                    <input
                      type="text"
                      placeholder="Filter sitemap stream..."
                      value={sitemapSearch}
                      onChange={(e) => setSitemapSearch(e.target.value)}
                      className="w-full bg-card-light border border-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* SITEMAP STREAM LIST */}
            {loadingFeed ? (
              <div className="py-16 text-center text-xs text-foreground-soft flex flex-col items-center gap-2">
                <RefreshCw className="animate-spin text-primary" size={28} />
                <span>Scanning source sitemaps for latest updates...</span>
              </div>
            ) : feedMode === 'sitemap' ? (
              filteredSitemapItems.length === 0 ? (
                <div className="py-16 text-center text-xs text-foreground-soft bg-card rounded-2xl border border-border">
                  No updates found matching your filter.
                </div>
              ) : (
                <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                  <div className="divide-y divide-border/40">
                    {filteredSitemapItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 hover:bg-card-light/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            {/* Today Tag */}
                            {item.isToday && (
                              <span className="bg-danger text-white text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
                                Updated Today
                              </span>
                            )}

                            {/* Category Badge */}
                            <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                              {item.category}
                            </span>

                            {/* Published Status Badge */}
                            {item.isAlreadyPublished ? (
                              <span className="bg-success/15 text-success text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 size={11} /> Published as: <strong className="font-mono">/{item.publishedSlug}</strong>
                              </span>
                            ) : (
                              <span className="bg-warning/15 text-warning text-[10px] font-bold px-2 py-0.5 rounded">
                                🆕 Not in Site Yet
                              </span>
                            )}

                            {/* Timestamp */}
                            {item.formattedDate && (
                              <span className="text-[11px] text-foreground-soft flex items-center gap-1 font-medium">
                                <Clock size={11} /> {item.formattedDate}
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h4 className="text-sm font-bold text-foreground leading-snug truncate">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-foreground-muted truncate mt-0.5">
                            {item.loc}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {item.isAlreadyPublished && item.publishedSlug && (
                            <Link
                              href={`/${item.publishedSlug}`}
                              target="_blank"
                              className="text-xs font-semibold px-3 py-2 rounded-xl border border-success/30 bg-success/10 hover:bg-success/20 text-success flex items-center gap-1.5 transition-colors"
                              title="View Published Post on Your Site"
                            >
                              <ExternalLink size={13} /> View on Site
                            </Link>
                          )}

                          <a
                            href={item.loc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl border border-border hover:border-primary text-foreground-soft hover:text-primary transition-colors"
                            title="Open Source Page"
                          >
                            <ExternalLink size={14} />
                          </a>

                          <button
                            onClick={async () => {
                              setTargetInput(item.slug || item.loc);
                              await handleScrapeTarget(item.slug || item.loc);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-xs font-bold px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 flex items-center gap-1.5 transition-colors"
                            title="Scrape and 1-Click Publish as Short Post"
                          >
                            <Zap size={13} /> ⚡ Short Post
                          </button>

                          <button
                            onClick={() => {
                              setTargetInput(item.slug || item.loc);
                              handleScrapeTarget(item.slug || item.loc);
                            }}
                            className="text-xs font-bold px-3.5 py-2 rounded-xl bg-primary text-white hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-sm"
                          >
                            <Sparkles size={13} /> Scrape & Copy Prompt
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ) : (
              /* CATEGORY BOX GRID (Alternative View) */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categoryFeedData.map((category, idx) => (
                  <div key={idx} className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm flex flex-col">
                    <div className="bg-card-light px-4 py-3 border-b border-border">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-primary">{category.category}</h3>
                    </div>
                    <ul className="divide-y divide-border/40 max-h-96 overflow-y-auto">
                      {category.items?.map((item, i) => (
                        <li key={i} className="hover:bg-card-light/50 transition-colors">
                          <button
                            onClick={() => {
                              setTargetInput(item.slug || item.link);
                              handleScrapeTarget(item.slug || item.link);
                            }}
                            className="w-full text-left p-3 flex items-center justify-between gap-2 group"
                          >
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                                {item.title}
                              </span>
                              {item.isAlreadyPublished && (
                                <span className="text-[9px] font-bold text-success flex items-center gap-1">
                                  <CheckCircle2 size={10} /> Published (/{item.publishedSlug})
                                </span>
                              )}
                            </div>
                            <ArrowRight size={13} className="text-foreground-soft group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: NON-TRENDING POST (DIRECT LINK / NO SLUG) */}
        {/* ========================================================================= */}
        {activeTab === 'direct' && (
          <div className="max-w-2xl mx-auto bg-card p-6 md:p-8 rounded-2xl border border-border shadow-md">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-lg">
                ⚡
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">⚡ Short Post Creator (Direct Link / Quick View)</h2>
                <p className="text-xs text-foreground-muted">
                  Bina bada article likhe, seedha Official Links ke sath short post live karein (Live on Home Page & opens in /viewjob#[slug])!
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveDirect} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-foreground mb-1 block">Post / Recruitment Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BEL Project Engineer Recruitment 2026 Online Form (35 Posts)"
                  value={directForm.title}
                  onChange={(e) => setDirectForm({ ...directForm, title: e.target.value })}
                  className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block">Custom SEO Slug (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. bel-project-engineer-recruitment-2026"
                    value={directForm.slug}
                    onChange={(e) => setDirectForm({ ...directForm, slug: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                  <span className="text-[10px] text-foreground-soft">Leave blank to auto-generate from title</span>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 flex items-center justify-between">
                    <span>Source Slug (Tracking)</span>
                    <span className="text-[10px] text-primary font-normal">Sitemap Match</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. bel-project-engineer-2026"
                    value={directForm.sourceSlug}
                    onChange={(e) => setDirectForm({ ...directForm, sourceSlug: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                  <span className="text-[10px] text-foreground-soft">Original source slug to track published status</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block">Category *</label>
                  <select
                    value={directForm.category}
                    onChange={(e) => setDirectForm({ ...directForm, category: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="job">Latest Jobs</option>
                    <option value="result">Latest Results</option>
                    <option value="admit-card">Admit Cards</option>
                    <option value="answer-key">Answer Keys</option>
                    <option value="syllabus">Syllabus</option>
                    <option value="admission">Admissions</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block">Department / Board</label>
                  <input
                    type="text"
                    placeholder="e.g. BEL, IIT, High Court, Railway"
                    value={directForm.department}
                    onChange={(e) => setDirectForm({ ...directForm, department: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1 block">Apply Online / Primary Direct URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://official-website.gov.in/apply-online"
                  value={directForm.directUrl}
                  onChange={(e) => setDirectForm({ ...directForm, directUrl: e.target.value })}
                  className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block">Official Notification PDF URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://.../notification.pdf"
                    value={directForm.notificationUrl || ''}
                    onChange={(e) => setDirectForm({ ...directForm, notificationUrl: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                  <span className="text-[10px] text-foreground-soft">Notification download button on /viewjob page</span>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block">Official Board Website URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://official-department.gov.in"
                    value={directForm.officialWebsite || ''}
                    onChange={(e) => setDirectForm({ ...directForm, officialWebsite: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                  <span className="text-[10px] text-foreground-soft">Official portal homepage button</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1 block">Short Detail (Title ke niche 1-line detail)</label>
                <input
                  type="text"
                  placeholder="e.g. 35 Posts | B.Tech/BE | Age: 18-32 | Direct Online Apply"
                  value={directForm.shortDetail}
                  onChange={(e) => setDirectForm({ ...directForm, shortDetail: e.target.value })}
                  className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block">Last Date (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 2026-07-20"
                    value={directForm.lastDate}
                    onChange={(e) => setDirectForm({ ...directForm, lastDate: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDirectForm({ title: '', slug: '', sourceSlug: '', category: 'job', directUrl: '', notificationUrl: '', officialWebsite: '', importantLinks: [], shortDetail: '', department: '', lastDate: '' })}
                  className="px-4 py-2 text-xs font-semibold text-foreground-muted hover:text-foreground"
                >
                  Clear Form
                </button>

                <button
                  type="submit"
                  disabled={savingDirect}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 shadow-md hover:scale-105"
                >
                  {savingDirect ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
                  🚀 Save & Publish Short Post Now!
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: LONG POST CREATOR (FULL MDX ARTICLE) */}
        {/* ========================================================================= */}
        {activeTab === 'long' && (
          <div className="max-w-4xl mx-auto bg-card p-6 md:p-8 rounded-2xl border border-border shadow-md">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
              <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center font-bold">
                📝
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Long SEO Post (Full MDX Article)</h2>
                <p className="text-xs text-foreground-muted">
                  Google ranking ke liye keyword-rich long slug aur tracking ke liye source slug ke sath publish karein.
                </p>
              </div>
            </div>

            {/* SEO Slug vs Source Slug Explanation Card */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-xs text-foreground-soft flex items-start gap-2.5 mb-4">
              <span className="text-primary font-bold text-base leading-none">💡</span>
              <div>
                <strong className="text-foreground font-semibold">Custom SEO Slug vs Source Tracking Slug:</strong>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  Aapki new site ke liye keywords-rich long slug (jaise <code className="bg-card px-1.5 py-0.5 rounded text-primary font-mono font-bold">upsssc-pet-prelims-online-form-2026-eligibility-syllabus</code>) Google par rank karega, jabki <code className="bg-card px-1.5 py-0.5 rounded font-mono font-bold">sourceSlug</code> sitemap stream me track karega ki ye recruitment site par already published hai ya nahi.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveLong} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block">Your Keyword-Rich Long SEO Slug *</label>
                  <input
                    type="text"
                    placeholder="e.g. upsssc-pet-prelims-online-form-2026-eligibility-syllabus"
                    value={longForm.slug}
                    onChange={(e) => setLongForm({ ...longForm, slug: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                  <span className="text-[10px] text-foreground-soft">Filename & internal page URL ke liye (Google ranking)</span>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 flex items-center justify-between">
                    <span>Source Slug (Tracking)</span>
                    <span className="text-[10px] text-primary font-normal">Sitemap match</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. upsssc-pet-2026"
                    value={longForm.sourceSlug}
                    onChange={(e) => setLongForm({ ...longForm, sourceSlug: e.target.value })}
                    className="w-full bg-card-light border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  />
                  <span className="text-[10px] text-foreground-soft">Original source ka short slug (auto-filled on scrape)</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1 block">Markdown / MDX Content *</label>
                <textarea
                  required
                  rows={16}
                  placeholder={`---\ntitle: "SSC CGL 2026 Online Form"\ndate: "2026-06-25"\ncategory: "job"\n---\n\n# SSC CGL 2026 Details Here...\n\n<InteractiveQuiz title="SSC CGL Practice" />`}
                  value={longForm.markdown}
                  onChange={(e) => setLongForm({ ...longForm, markdown: e.target.value })}
                  className="w-full bg-card-light border border-border rounded-xl p-4 font-mono text-xs text-foreground focus:outline-none focus:border-primary resize-y leading-relaxed"
                />
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setLongForm({ title: '', slug: '', sourceSlug: '', category: 'job', markdown: '' })}
                  className="px-4 py-2 text-xs font-semibold text-foreground-muted hover:text-foreground"
                >
                  Clear Content
                </button>

                <button
                  type="submit"
                  disabled={savingLong}
                  className="px-6 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:opacity-90 transition-opacity flex items-center gap-1.5 disabled:opacity-50 shadow-sm"
                >
                  {savingLong ? <RefreshCw className="animate-spin" size={14} /> : <FileText size={14} />}
                  Save MDX Post
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: DEDICATED LONG PILLAR POSTS DIRECTORY */}
        {/* ========================================================================= */}
        {activeTab === 'longposts' && (
          <div className="flex flex-col gap-6">
            
            {/* Header with Search & Metrics */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-amber-500/10 via-primary/10 to-transparent p-5 rounded-2xl border border-border">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">🏆</span>
                  <h2 className="text-lg font-bold text-foreground">Long Pillar Posts Directory</h2>
                  <span className="bg-amber-500/20 text-amber-500 text-xs font-black px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    {longPostsCount} Articles
                  </span>
                </div>
                <p className="text-xs text-foreground-muted">
                  Aapki site par publish huye sabhi 100% AdSense Grade-A Long Pillar Articles. Yahan se kisi bhi post ko direct view karein ya MDX me edit karein.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative w-full md:w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-soft" />
                  <input
                    type="text"
                    placeholder="Search long posts..."
                    value={searchLongQuery}
                    onChange={(e) => setSearchLongQuery(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl pl-9 pr-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <button
                  onClick={() => setActiveTab('long')}
                  className="text-xs font-bold px-3.5 py-2 rounded-xl bg-primary text-white hover:opacity-90 transition-opacity flex items-center gap-1.5 whitespace-nowrap shadow-sm"
                >
                  <PlusCircle size={14} /> Write New
                </button>

                <button
                  onClick={fetchPosts}
                  disabled={loadingPosts}
                  className="text-xs font-semibold p-2 rounded-xl border border-border bg-card hover:bg-card-light text-foreground flex items-center"
                  title="Refresh List"
                >
                  <RefreshCw size={14} className={loadingPosts ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-card p-4 rounded-xl border border-border">
                <div className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider">🏆 Total Long Posts</div>
                <div className="text-2xl font-black text-amber-500 mt-1">{longPostsCount}</div>
                <div className="text-[10px] text-foreground-soft mt-0.5">Dedicated SEO URLs</div>
              </div>
              <div className="bg-card p-4 rounded-xl border border-border">
                <div className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider">⚡ Short / Quick View</div>
                <div className="text-2xl font-black text-foreground mt-1">{shortPostsCount}</div>
                <div className="text-[10px] text-foreground-soft mt-0.5">Micro posts</div>
              </div>
              <div className="bg-card p-4 rounded-xl border border-border">
                <div className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider">📊 Total Repository</div>
                <div className="text-2xl font-black text-primary mt-1">{postsList.length}</div>
                <div className="text-[10px] text-foreground-soft mt-0.5">Active recruitments</div>
              </div>
              <div className="bg-card p-4 rounded-xl border border-border">
                <div className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider">🎯 Pillar Ratio</div>
                <div className="text-2xl font-black text-emerald-500 mt-1">
                  {postsList.length > 0 ? ((longPostsCount / postsList.length) * 100).toFixed(1) : 0}%
                </div>
                <div className="text-[10px] text-foreground-soft mt-0.5">Pillar content share</div>
              </div>
            </div>

            {/* Long Posts Cards & List */}
            {loadingPosts ? (
              <div className="py-16 text-center text-xs text-foreground-soft">Loading long pillar posts...</div>
            ) : filteredLongPosts.length === 0 ? (
              <div className="py-16 text-center bg-card rounded-2xl border border-border">
                <p className="text-sm font-semibold text-foreground">No long posts found matching "{searchLongQuery}"</p>
                <p className="text-xs text-foreground-muted mt-1">Check search query or write a new long post.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLongPosts.map((post, idx) => (
                  <div
                    key={post.slug}
                    className="bg-card p-5 rounded-2xl border border-border hover:border-primary/50 shadow-sm transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Top Meta Line */}
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold bg-amber-500/15 text-amber-500 px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                            🏆 #{idx + 1}
                          </span>
                          <span className="text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded uppercase">
                            {post.category || 'job'}
                          </span>
                        </div>
                        <span className="text-[11px] text-foreground-soft font-mono">
                          {post.date || 'Active'}
                        </span>
                      </div>

                      {/* Post Title */}
                      <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors leading-snug">
                        {post.title}
                      </h3>

                      {/* SEO Slug */}
                      <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[11px] bg-card-light text-foreground-muted px-2 py-0.5 rounded border border-border">
                          /{post.slug}
                        </span>
                        {post.department && (
                          <span className="text-[11px] text-foreground-soft">
                            • {post.department}
                          </span>
                        )}
                        {post.totalPosts && (
                          <span className="text-[11px] text-foreground-soft">
                            • {post.totalPosts} Posts
                          </span>
                        )}
                      </div>

                      {post.shortDetail && (
                        <p className="text-[11px] text-foreground-muted mt-2 line-clamp-2">
                          {post.shortDetail}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 mt-4 border-t border-border flex items-center justify-between gap-2 flex-wrap">
                      <a
                        href={`/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 flex items-center gap-1.5 shadow-sm transition-all"
                        title="Direct Live View on Site"
                      >
                        <ExternalLink size={13} /> View Live Post ↗
                      </a>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleEditLongPost(post.slug)}
                          className="px-3 py-1.5 rounded-xl border border-border hover:border-primary text-foreground text-xs font-semibold flex items-center gap-1 transition-colors"
                          title="Load and edit this markdown content in editor"
                        >
                          <Edit3 size={13} /> Edit MDX
                        </button>

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`https://sarkariresultcorner.com/${post.slug}`);
                            showToast(`Copied URL: https://sarkariresultcorner.com/${post.slug}`);
                          }}
                          className="p-1.5 rounded-xl border border-border hover:border-foreground text-foreground-soft hover:text-foreground transition-colors"
                          title="Copy Public URL"
                        >
                          <Copy size={13} />
                        </button>

                        <button
                          onClick={() => handleDeletePost(post.slug)}
                          className="p-1.5 rounded-xl border border-border hover:border-danger text-foreground-soft hover:text-danger transition-colors"
                          title="Delete Post"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: MANAGE ALL POSTS */}
        {/* ========================================================================= */}
        {activeTab === 'manage' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-foreground">All Live Posts ({postsList.length})</h2>
                <p className="text-xs text-foreground-muted">Manage your full articles and non-trending direct link posts</p>
                
                {/* Filter Pills */}
                <div className="flex items-center gap-2 flex-wrap mt-3">
                  <button
                    onClick={() => setManageTypeFilter('all')}
                    className={`text-xs font-semibold px-3 py-1 rounded-lg border transition-all ${
                      manageTypeFilter === 'all'
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'border-border bg-card text-foreground-muted hover:text-foreground'
                    }`}
                  >
                    All Posts ({postsList.length})
                  </button>
                  <button
                    onClick={() => setManageTypeFilter('long')}
                    className={`text-xs font-semibold px-3 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
                      manageTypeFilter === 'long'
                        ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                        : 'border-border bg-card text-foreground-muted hover:text-foreground'
                    }`}
                  >
                    <span>🏆 Long Posts ({longPostsCount})</span>
                  </button>
                  <button
                    onClick={() => setManageTypeFilter('short')}
                    className={`text-xs font-semibold px-3 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
                      manageTypeFilter === 'short'
                        ? 'bg-warning text-white border-warning shadow-sm'
                        : 'border-border bg-card text-foreground-muted hover:text-foreground'
                    }`}
                  >
                    <span>⚡ Short Posts ({shortPostsCount})</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative w-full md:w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-soft" />
                  <input
                    type="text"
                    placeholder="Search posts..."
                    value={searchPostQuery}
                    onChange={(e) => setSearchPostQuery(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl pl-9 pr-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                  />
                </div>

                <button
                  onClick={fetchPosts}
                  disabled={loadingPosts}
                  className="text-xs font-semibold px-3 py-2 rounded-xl border border-border bg-card hover:bg-card-light text-foreground flex items-center gap-1.5"
                >
                  <RefreshCw size={12} className={loadingPosts ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>

            {loadingPosts ? (
              <div className="py-12 text-center text-xs text-foreground-soft">Loading posts...</div>
            ) : filteredPostsList.length === 0 ? (
              <div className="py-12 text-center text-xs text-foreground-soft">No posts found matching search.</div>
            ) : (
              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-card-light text-foreground-muted uppercase tracking-wider text-[10px] border-b border-border">
                      <tr>
                        <th className="p-3.5">Post Title</th>
                        <th className="p-3.5">Type</th>
                        <th className="p-3.5">Category</th>
                        <th className="p-3.5">Date</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {filteredPostsList.map((post) => (
                        <tr key={post.slug} className="hover:bg-card-light/40 transition-colors">
                          <td className="p-3.5 font-semibold text-foreground max-w-xs">
                            <div className="truncate">{post.title}</div>
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              <span className="font-mono text-[10px] bg-card-light text-foreground-soft px-1.5 py-0.5 rounded border border-border" title="Your Site SEO Slug">
                                /{post.slug}
                              </span>
                              {post.sourceSlug && (
                                <span className="font-mono text-[9px] bg-primary/10 text-primary font-medium px-1.5 py-0.5 rounded" title="Original Source Tracking Slug">
                                  src: {post.sourceSlug}
                                </span>
                              )}
                            </div>
                            {post.shortDetail && (
                              <div className="text-[11px] text-foreground-muted font-normal truncate mt-1">
                                {post.shortDetail}
                              </div>
                            )}
                          </td>
                          <td className="p-3.5">
                            {post.isLongPost ? (
                              <span className="bg-amber-500/15 text-amber-500 font-bold px-2 py-0.5 rounded text-[10px] flex items-center gap-1 w-max border border-amber-500/30">
                                🏆 Long Pillar Post
                              </span>
                            ) : post.isDirectLink ? (
                              <span className="bg-warning/15 text-warning font-bold px-2 py-0.5 rounded text-[10px] flex items-center gap-1 w-max">
                                ⚡ Short Post <ExternalLink size={10} />
                              </span>
                            ) : (
                              <span className="bg-primary/15 text-primary font-bold px-2 py-0.5 rounded text-[10px] w-max block">
                                Full Article (Slug)
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 uppercase font-medium text-foreground-soft">
                            {post.category}
                          </td>
                          <td className="p-3.5 text-foreground-soft">
                            {post.date || '-'}
                          </td>
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {post.isLongPost ? (
                                <>
                                  <a
                                    href={`/${post.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 rounded-lg bg-primary/15 text-primary hover:bg-primary hover:text-white font-bold text-[11px] flex items-center gap-1 transition-colors"
                                    title="View Live Long Post ↗"
                                  >
                                    View Post <ExternalLink size={11} />
                                  </a>
                                  <button
                                    onClick={() => handleEditLongPost(post.slug)}
                                    className="p-1.5 rounded-lg border border-border hover:border-primary text-foreground-soft hover:text-primary transition-colors"
                                    title="Edit in MDX Editor"
                                  >
                                    <Edit3 size={13} />
                                  </button>
                                </>
                              ) : post.isDirectLink ? (
                                <a
                                  href={`/viewjob#${post.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg border border-border hover:border-primary text-foreground-soft hover:text-primary transition-colors"
                                  title="View Quick Job Page (/viewjob#[slug])"
                                >
                                  <ExternalLink size={13} />
                                </a>
                              ) : (
                                <Link
                                  href={`/${post.slug}`}
                                  target="_blank"
                                  className="p-1.5 rounded-lg border border-border hover:border-primary text-foreground-soft hover:text-primary transition-colors"
                                  title="View Article"
                                >
                                  <ExternalLink size={13} />
                                </Link>
                              )}

                              <button
                                onClick={() => handleDeletePost(post.slug)}
                                className="p-1.5 rounded-lg border border-border hover:border-danger text-foreground-soft hover:text-danger transition-colors"
                                title="Delete Post"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
