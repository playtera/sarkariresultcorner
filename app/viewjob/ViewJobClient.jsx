'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  ExternalLink,
  Calendar,
  Building2,
  Share2,
  Check,
  Copy,
  ArrowLeft,
  ShieldCheck,
  Clock,
  AlertCircle,
  Search,
  Zap,
  FileText,
  Globe,
  Radio,
  ArrowRight,
  CreditCard,
  UserCheck,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  BookOpen
} from 'lucide-react';

export default function ViewJobClient({ allPosts = [] }) {
  const [selectedSlug, setSelectedSlug] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [searchFilter, setSearchFilter] = useState('');

  // Extract slug from URL hash or query params
  useEffect(() => {
    const parseUrlIdentifier = () => {
      // 1. Check window.location.hash (e.g. #ssc_chsl or #ssc-chsl)
      const hash = window.location.hash.replace(/^#/, '').trim();
      if (hash) {
        setSelectedSlug(hash);
        return;
      }

      // 2. Check query params (e.g. ?slug=... or ?post=...)
      if (typeof window !== 'undefined' && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const querySlug = params.get('slug') || params.get('post');
        if (querySlug) {
          setSelectedSlug(querySlug);
          return;
        }
      }

      setSelectedSlug('');
    };

    parseUrlIdentifier();
    window.addEventListener('hashchange', parseUrlIdentifier);
    return () => window.removeEventListener('hashchange', parseUrlIdentifier);
  }, []);

  // Find active post matching slug, hyphen/underscore variation, or sourceSlug
  const activePost = useMemo(() => {
    if (!selectedSlug) return null;
    const clean = selectedSlug.toLowerCase().trim();
    const cleanUnder = clean.replace(/-/g, '_');
    const cleanHyphen = clean.replace(/_/g, '-');

    return allPosts.find(p => {
      const s = (p.slug || '').toLowerCase();
      const src = (p.sourceSlug || '').toLowerCase();
      return (
        s === clean ||
        s === cleanUnder ||
        s === cleanHyphen ||
        src === clean ||
        src === cleanUnder ||
        src === cleanHyphen
      );
    }) || null;
  }, [selectedSlug, allPosts]);

  // List of all short / direct posts for navigation
  const shortPosts = useMemo(() => {
    const list = allPosts.filter(p => p.isDirectLink || p.directUrl);
    return list.length > 0 ? list : allPosts.slice(0, 15);
  }, [allPosts]);

  // Filtered short posts when browsing
  const filteredShortPosts = useMemo(() => {
    const q = searchFilter.toLowerCase().trim();
    if (!q) return shortPosts;
    return shortPosts.filter(p => 
      p.title?.toLowerCase().includes(q) ||
      p.department?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.slug?.toLowerCase().includes(q)
    );
  }, [shortPosts, searchFilter]);

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 3000);
    } catch (e) {}
  };

  const shareToWhatsApp = (title, url) => {
    const shareText = encodeURIComponent(`*${title}*\nCheck official details & apply online:\n${url}`);
    window.open(`https://api.whatsapp.com/send?text=${shareText}`, '_blank');
  };

  const shareToTelegram = (title, url) => {
    const shareText = encodeURIComponent(`*${title}*\n${url}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
  };

  const selectPost = (slug) => {
    window.location.hash = slug;
    setSelectedSlug(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Compile all links for the active post
  const compiledLinks = useMemo(() => {
    if (!activePost) return [];
    const list = [];
    const seenUrls = new Set();

    // 1. Primary Direct URL (Apply Online / Result)
    if (activePost.directUrl && !seenUrls.has(activePost.directUrl)) {
      seenUrls.add(activePost.directUrl);
      const isResult = activePost.category === 'result';
      const isAdmit = activePost.category === 'admit-card';
      let label = 'Apply Online / Primary Action Link';
      if (isResult) label = 'Check Result / Download Scorecard';
      else if (isAdmit) label = 'Download Admit Card / Hall Ticket';

      list.push({
        label,
        url: activePost.directUrl,
        isPrimary: true
      });
    }

    // 2. Notification PDF URL
    if (activePost.notificationUrl && !seenUrls.has(activePost.notificationUrl)) {
      seenUrls.add(activePost.notificationUrl);
      list.push({
        label: 'Download Official Notification PDF',
        url: activePost.notificationUrl,
        isPdf: true
      });
    }

    // 3. Official Board Website
    if (activePost.officialWebsite && !seenUrls.has(activePost.officialWebsite)) {
      seenUrls.add(activePost.officialWebsite);
      list.push({
        label: 'Official Department / Board Website',
        url: activePost.officialWebsite,
        isPortal: true
      });
    }

    // 4. Any links from importantLinks array
    if (Array.isArray(activePost.importantLinks)) {
      for (const item of activePost.importantLinks) {
        if (item.url && !seenUrls.has(item.url)) {
          seenUrls.add(item.url);
          list.push({
            label: item.label || 'Official Link',
            url: item.url
          });
        }
      }
    }

    // 5. Fallback links from mock object if present
    if (activePost.links) {
      if (activePost.links.downloadNotification && !seenUrls.has(activePost.links.downloadNotification)) {
        seenUrls.add(activePost.links.downloadNotification);
        list.push({
          label: 'Official Advertisement / Notification PDF',
          url: activePost.links.downloadNotification,
          isPdf: true
        });
      }
      if (activePost.links.officialWebsite && !seenUrls.has(activePost.links.officialWebsite)) {
        seenUrls.add(activePost.links.officialWebsite);
        list.push({
          label: 'Official Portal Homepage',
          url: activePost.links.officialWebsite,
          isPortal: true
        });
      }
    }

    return list;
  }, [activePost]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* 1. Header Navigation */}
      <Header />

      {/* 2. Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl flex flex-col gap-6">

        {/* Top Breadcrumb & Controls */}
        <div className="flex items-center justify-between gap-3 text-xs text-foreground-soft font-semibold pb-2 border-b border-border/60">
          <Link
            href="/"
            className="flex items-center gap-1.5 hover:text-primary transition-colors py-1 px-2.5 rounded-lg border border-border/70 bg-card hover:border-primary"
          >
            <ArrowLeft size={14} /> Back to Sarkari Result Home
          </Link>

          <div className="flex items-center gap-2">
            <span className="bg-primary/10 text-primary px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5">
              <Zap size={12} /> Quick Update View
            </span>
            <span className="bg-card-light text-foreground-muted px-2 py-0.5 rounded text-[10px] hidden sm:inline-block">
              noindex
            </span>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* VIEW 1: ACTIVE POST DETAILS (When hash or slug matches) */}
        {/* ===================================================================== */}
        {activePost ? (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            
            {/* Main Job Hero Card */}
            <div className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-md flex flex-col gap-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

              {/* Tag Row */}
              <div className="flex items-center gap-2 flex-wrap">
                {activePost.department && (
                  <span className="bg-card-light text-foreground font-semibold text-xs px-3 py-1 rounded-xl border border-border flex items-center gap-1.5">
                    <Building2 size={13} className="text-primary" /> {activePost.department}
                  </span>
                )}

                <span className="bg-primary/15 text-primary text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider">
                  {activePost.category || 'Recruitment'}
                </span>

                <span className="bg-success/15 text-success text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck size={12} /> 100% Official
                </span>
              </div>

              {/* H1 Title */}
              <h1 className="text-xl md:text-2xl font-black text-foreground leading-snug">
                {activePost.title}
              </h1>

              {/* Short Detail Summary Box */}
              {activePost.shortDetail && (
                <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 text-xs md:text-sm font-medium text-foreground leading-relaxed flex items-start gap-3">
                  <span className="text-primary text-base">📌</span>
                  <p className="flex-1">{activePost.shortDetail}</p>
                </div>
              )}

              {/* Key Info Stat Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-card-light/60 p-3 rounded-xl border border-border flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-foreground-soft uppercase tracking-wider flex items-center gap-1">
                    <Calendar size={11} /> Application Begin
                  </span>
                  <span className="text-xs font-bold text-foreground truncate">
                    {activePost.startDate || activePost.date || 'Available Now'}
                  </span>
                </div>

                <div className="bg-card-light/60 p-3 rounded-xl border border-danger/30 bg-danger/5 flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-danger uppercase tracking-wider flex items-center gap-1">
                    <Clock size={11} /> Last Date to Apply
                  </span>
                  <span className="text-xs font-black text-danger truncate">
                    {activePost.lastDate || 'Refer Notification'}
                  </span>
                </div>

                <div className="bg-card-light/60 p-3 rounded-xl border border-border flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-foreground-soft uppercase tracking-wider flex items-center gap-1">
                    <GraduationCap size={11} /> Total Vacancies
                  </span>
                  <span className="text-xs font-bold text-primary truncate">
                    {activePost.totalPosts ? `${activePost.totalPosts} Posts` : 'Refer Notification'}
                  </span>
                </div>

                <div className="bg-card-light/60 p-3 rounded-xl border border-border flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-foreground-soft uppercase tracking-wider flex items-center gap-1">
                    <Radio size={11} /> Official Access
                  </span>
                  <span className="text-xs font-bold text-emerald-500 truncate flex items-center gap-1">
                    <CheckCircle2 size={12} /> Direct Verified
                  </span>
                </div>
              </div>
            </div>

            {/* ===================================================================== */}
            {/* 1. DATES & FEES SIDE-BY-SIDE GRID */}
            {/* ===================================================================== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* 📅 Important Dates Card */}
              <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
                <div className="flex items-center gap-2.5 border-b border-border pb-3">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <Calendar size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Important Dates</h3>
                    <p className="text-[11px] text-foreground-muted">Online application & exam timeline</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light">
                    <span className="text-foreground-soft font-medium">Online Apply Start</span>
                    <span className="font-bold text-foreground">{activePost.startDate || activePost.date || 'Available Now'}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light border border-danger/30">
                    <span className="text-danger font-bold flex items-center gap-1">
                      <Clock size={12} /> Registration Last Date
                    </span>
                    <span className="font-extrabold text-danger">{activePost.lastDate || 'Refer Notification'}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light">
                    <span className="text-foreground-soft font-medium">Fee Payment Last Date</span>
                    <span className="font-bold text-foreground">{activePost.feeLastDate || activePost.lastDate || 'Refer Notification'}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light">
                    <span className="text-foreground-soft font-medium">Exam Date</span>
                    <span className="font-bold text-primary">{activePost.examDate || 'To be announced'}</span>
                  </div>
                </div>
              </div>

              {/* 💰 Application Fee Card */}
              <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
                <div className="flex items-center gap-2.5 border-b border-border pb-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                    <CreditCard size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Application Fee</h3>
                    <p className="text-[11px] text-foreground-muted">Category-wise examination fee</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light">
                    <span className="text-foreground-soft font-medium">General / OBC / EWS</span>
                    <span className="font-bold text-foreground">
                      {activePost.fees?.general || activePost.feeGeneral || activePost.general || (typeof activePost.fees === 'string' && activePost.fees ? activePost.fees : null) || (activePost.fees?.rawText ? activePost.fees.rawText : 'Refer Notification')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light">
                    <span className="text-foreground-soft font-medium">SC / ST / PH / Reserved</span>
                    <span className="font-bold text-emerald-500">
                      {activePost.fees?.sc_st || activePost.feeScSt || activePost.sc_st || 'Exempted / ₹ 0'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-card-light/70 flex flex-col gap-1 border border-border/60">
                    <span className="text-[10px] text-foreground-muted uppercase font-bold tracking-wider">Payment Mode</span>
                    <span className="text-[11px] font-medium text-foreground leading-snug">
                      {activePost.fees?.paymentMode || activePost.feePaymentMode || activePost.paymentMode || 'Online via Net Banking, Debit Card, Credit Card, or UPI.'}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* ===================================================================== */}
            {/* 2. AGE LIMIT & ELIGIBILITY CONDITIONS CARD */}
            {/* ===================================================================== */}
            <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2.5 border-b border-border pb-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                  <UserCheck size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Age Limit Criteria</h3>
                  <p className="text-[11px] text-foreground-muted">
                    {activePost.ageLimit?.asOn || activePost.age?.asOn || activePost.ageAsOn || activePost.asOn ? `Calculation as on ${activePost.ageLimit?.asOn || activePost.age?.asOn || activePost.ageAsOn || activePost.asOn}` : 'As per recruitment board norms'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-card-light border border-border flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Minimum Age</span>
                  <span className="text-sm font-extrabold text-foreground">
                    {activePost.ageLimit?.min || activePost.age?.min || activePost.minAge || activePost.min ? `${activePost.ageLimit?.min || activePost.age?.min || activePost.minAge || activePost.min} Years` : '18 Years'}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-card-light border border-border flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Maximum Age</span>
                  <span className="text-sm font-extrabold text-foreground">
                    {activePost.ageLimit?.max || activePost.age?.max || activePost.maxAge || activePost.max ? `${activePost.ageLimit?.max || activePost.age?.max || activePost.maxAge || activePost.max} Years` : 'As per rules'}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-card-light border border-border flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Age Relaxation</span>
                  <span className="text-xs font-semibold text-primary truncate">
                    {activePost.ageLimit?.relaxation || activePost.age?.relaxation || activePost.ageRelaxation || activePost.relaxation || 'Extra as per Govt Norms'}
                  </span>
                </div>
              </div>
            </div>

            {/* ===================================================================== */}
            {/* 3. VACANCY BREAKDOWN & EDUCATIONAL ELIGIBILITY TABLE */}
            {/* ===================================================================== */}
            <div className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm flex flex-col gap-4 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                    <GraduationCap size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Vacancy Details & Educational Qualification</h3>
                    <p className="text-[11px] text-foreground-muted">Post-wise vacancy count & minimum educational qualification</p>
                  </div>
                </div>

                {activePost.totalPosts && (
                  <span className="bg-primary/10 text-primary text-xs font-extrabold px-3 py-1 rounded-full w-max border border-primary/20">
                    Total: {activePost.totalPosts} Posts
                  </span>
                )}
              </div>

              {/* Vacancy Table */}
              {Array.isArray(activePost.vacancies) && activePost.vacancies.length > 0 ? (
                <div className="overflow-x-auto rounded-2xl border border-border">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-card-light border-b border-border font-bold text-foreground">
                        <th className="p-3.5">Post Name</th>
                        <th className="p-3.5 text-center whitespace-nowrap">Total Posts</th>
                        <th className="p-3.5 min-w-[240px]">Educational Qualification & Criteria</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {activePost.vacancies.map((v, i) => (
                        <tr key={i} className="hover:bg-card-light/40 transition-colors">
                          <td className="p-3.5 font-bold text-foreground align-top">
                            {v.postName}
                          </td>
                          <td className="p-3.5 font-black text-primary text-center whitespace-nowrap align-top">
                            {v.total || '-'}
                          </td>
                          <td className="p-3.5 text-foreground-soft leading-relaxed align-top">
                            {v.eligibility || 'Refer to the official notification for complete details.'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-card-light border border-border flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                    <BookOpen size={14} className="text-primary" />
                    <span>Educational Eligibility & Criteria</span>
                  </div>
                  <p className="text-xs text-foreground-soft leading-relaxed">
                    {activePost.shortDetail || 'Please refer to the official advertisement PDF for detailed educational eligibility and age qualifications.'}
                  </p>
                </div>
              )}
            </div>

            {/* ===================================================================== */}
            {/* OFFICIAL VERIFIED LINKS SECTION (THE STAR COMPONENT) */}
            {/* ===================================================================== */}
            <div className="bg-card p-6 md:p-8 rounded-3xl border-2 border-primary/40 shadow-lg flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <h2 className="text-base md:text-lg font-black text-foreground flex items-center gap-2">
                    <Globe size={18} className="text-primary" />
                    Official Important Links
                  </h2>
                  <p className="text-xs text-foreground-muted mt-0.5">
                    Directly access the official government portal without any intermediate ad links.
                  </p>
                </div>
                <span className="text-[10px] font-bold bg-success/15 text-success px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                  <ShieldCheck size={12} /> Official Verified
                </span>
              </div>

              {/* Links Grid */}
              <div className="flex flex-col gap-3">
                {compiledLinks.length === 0 ? (
                  <div className="p-4 rounded-xl bg-card-light text-center text-xs text-foreground-muted">
                    Official links are being updated. Check department website shortly.
                  </div>
                ) : (
                  compiledLinks.map((link, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        link.isPrimary
                          ? 'bg-primary/10 border-primary shadow-sm'
                          : 'bg-card-light border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold flex-shrink-0 ${
                          link.isPrimary
                            ? 'bg-primary text-white'
                            : 'bg-card border border-border text-foreground-soft'
                        }`}>
                          {link.isPdf ? <FileText size={16} /> : link.isPortal ? <Globe size={16} /> : <Zap size={16} />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-foreground truncate">
                            {link.label}
                          </h4>
                          <span className="text-[11px] text-foreground-muted font-mono truncate block max-w-sm">
                            {link.url}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                        <button
                          onClick={() => copyText(link.url, `link-${idx}`)}
                          className="p-2 rounded-xl border border-border bg-card hover:bg-card-light text-foreground-soft hover:text-foreground text-xs font-semibold flex items-center gap-1"
                          title="Copy Link URL"
                        >
                          {copiedKey === `link-${idx}` ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                        </button>

                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 ${
                            link.isPrimary
                              ? 'bg-primary text-white hover:opacity-95'
                              : 'bg-card border border-border text-foreground hover:border-primary'
                          }`}
                        >
                          Open Link <ExternalLink size={13} />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Security Advisory */}
              <div className="bg-warning/10 border border-warning/30 rounded-2xl p-4 flex items-start gap-3 text-xs text-foreground-soft">
                <AlertCircle size={16} className="text-warning flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="text-foreground">Advisory:</strong> Candidates must verify eligibility conditions and read the official advertisement carefully before submitting any online fee. SarkariResultCorner connects you directly to official department portals.
                </p>
              </div>

              {/* Share & Copy Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/70 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
                      copyText(shareUrl, 'page-url');
                    }}
                    className="px-3 py-2 rounded-xl border border-border bg-card hover:bg-card-light text-foreground font-semibold flex items-center gap-1.5"
                  >
                    {copiedKey === 'page-url' ? <Check size={14} className="text-success" /> : <Share2 size={14} />}
                    {copiedKey === 'page-url' ? 'Link Copied!' : 'Copy Page Link'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => shareToWhatsApp(activePost.title, typeof window !== 'undefined' ? window.location.href : '')}
                    className="px-3.5 py-2 rounded-xl bg-success/20 text-success hover:bg-success/30 font-bold flex items-center gap-1.5 transition-colors"
                  >
                    💬 Share to WhatsApp
                  </button>

                  <button
                    onClick={() => shareToTelegram(activePost.title, typeof window !== 'undefined' ? window.location.href : '')}
                    className="px-3.5 py-2 rounded-xl bg-info/20 text-info hover:bg-info/30 font-bold flex items-center gap-1.5 transition-colors"
                  >
                    ✈️ Telegram
                  </button>
                </div>
              </div>
            </div>

            {/* Detailed Guidelines & Notification Summary (if full markdown/html content exists) */}
            {activePost.htmlBody && activePost.htmlBody.length > 50 && (
              <div className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
                <div className="flex items-center gap-2.5 border-b border-border pb-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold">
                    <BookOpen size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Detailed Notification Summary & Notes</h3>
                    <p className="text-[11px] text-foreground-muted">Official notification breakdown and guidelines</p>
                  </div>
                </div>

                <div 
                  className="prose prose-invert max-w-none text-xs md:text-sm text-foreground-soft leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: activePost.htmlBody }}
                />
              </div>
            )}

            {/* Other Quick Updates Box */}
            <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  ⚡ More Recent Quick Updates
                </h3>
                <span className="text-[11px] text-foreground-muted">
                  Click any to view instantly
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shortPosts
                  .filter(p => p.slug !== activePost.slug)
                  .slice(0, 6)
                  .map((other, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectPost(other.slug)}
                      className="p-3.5 rounded-2xl border border-border bg-card-light hover:border-primary text-left flex flex-col gap-1 transition-all group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-bold uppercase text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                          {other.category || 'job'}
                        </span>
                        {other.lastDate && (
                          <span className="text-[10px] text-foreground-soft font-medium">
                            Last Date: {other.lastDate}
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 mt-0.5">
                        {other.title}
                      </h4>
                      {other.shortDetail && (
                        <p className="text-[11px] text-foreground-muted line-clamp-1">
                          {other.shortDetail}
                        </p>
                      )}
                    </button>
                  ))}
              </div>
            </div>

          </div>
        ) : (
          /* ===================================================================== */
          /* VIEW 2: ALL QUICK UPDATES DIRECTORY (When no specific post selected) */
          /* ===================================================================== */
          <div className="flex flex-col gap-6">
            
            {/* Header Banner */}
            <div className="bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
                  ⚡ Micro-Posts & Direct Links
                </span>
                <h1 className="text-xl md:text-2xl font-black text-foreground mt-2">
                  Quick Recruitment Updates Directory
                </h1>
                <p className="text-xs text-foreground-muted mt-1 max-w-xl leading-relaxed">
                  Fast, concise recruitment notices with 100% verified official apply & notification links. Select any update to view official links.
                </p>
              </div>

              {/* Search in quick updates */}
              <div className="relative w-full md:w-72 flex-shrink-0">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground-soft" />
                <input
                  type="text"
                  placeholder="Search quick updates..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full bg-card-light border border-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* List of short posts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredShortPosts.length === 0 ? (
                <div className="col-span-2 py-16 text-center text-xs text-foreground-soft bg-card rounded-2xl border border-border">
                  No quick updates found matching your search.
                </div>
              ) : (
                filteredShortPosts.map((post, idx) => (
                  <div
                    key={idx}
                    className="bg-card p-5 rounded-2xl border border-border shadow-sm hover:border-primary/60 transition-all flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase text-primary bg-primary/10 px-2 py-0.5 rounded">
                          {post.category || 'job'}
                        </span>
                        {post.lastDate && (
                          <span className="text-[11px] text-danger font-semibold flex items-center gap-1">
                            <Clock size={11} /> {post.lastDate}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-foreground leading-snug">
                        {post.title}
                      </h3>

                      {post.shortDetail && (
                        <p className="text-xs text-foreground-muted mt-1 line-clamp-2">
                          {post.shortDetail}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-foreground-soft truncate max-w-[180px]">
                        {post.department || 'Official Board'}
                      </span>

                      <button
                        onClick={() => selectPost(post.slug)}
                        className="px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs flex items-center gap-1.5 hover:opacity-90 transition-opacity"
                      >
                        View Official Links <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

      </main>

      {/* 3. Footer */}
      <Footer />
    </div>
  );
}
