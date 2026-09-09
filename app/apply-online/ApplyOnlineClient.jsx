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
  BookOpen,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Camera,
  Layers,
  AlertTriangle,
  RotateCcw,
  Award,
  Smartphone,
  Info,
  Lock,
  Eye,
  Download,
  ShieldAlert
} from 'lucide-react';

export default function ApplyOnlineClient({ allPosts = [] }) {
  const [selectedSlug, setSelectedSlug] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // 1. Detect Slug from URL Hash or Query Params
  useEffect(() => {
    const parseUrlIdentifier = () => {
      if (typeof window === 'undefined') return;

      const hash = window.location.hash.replace(/^#/, '').trim();
      if (hash) {
        setSelectedSlug(hash);
        return;
      }

      if (window.location.search) {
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

  // 2. Resolve Active Post matching slug, hyphen/underscore variations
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

  // 3. Safe Field Parsers (Prevents Objects as React child crash)
  const displayAgeMin = useMemo(() => {
    if (!activePost) return '18 Years';
    if (activePost.ageLimit?.min) return `${activePost.ageLimit.min} Years`;
    if (activePost.age?.min) return `${activePost.age.min} Years`;
    if (activePost.minAge) return `${activePost.minAge} Years`;
    if (typeof activePost.ageLimit === 'string') return activePost.ageLimit;
    return '18 Years';
  }, [activePost]);

  const displayAgeMax = useMemo(() => {
    if (!activePost) return 'As per rules';
    if (activePost.ageLimit?.max) return `${activePost.ageLimit.max} Years`;
    if (activePost.age?.max) return `${activePost.age.max} Years`;
    if (activePost.maxAge) return `${activePost.maxAge} Years`;
    return 'As per rules';
  }, [activePost]);

  const displayAgeRelaxation = useMemo(() => {
    if (!activePost) return 'Extra as per Govt Norms';
    if (activePost.ageLimit?.relaxation) return activePost.ageLimit.relaxation;
    if (activePost.age?.relaxation) return activePost.age.relaxation;
    if (activePost.ageRelaxation) return activePost.ageRelaxation;
    return 'Extra as per Recruitment Rules';
  }, [activePost]);

  const displayAgeAsOn = useMemo(() => {
    if (!activePost) return '';
    return activePost.ageLimit?.asOn || activePost.age?.asOn || activePost.ageAsOn || activePost.asOn || '';
  }, [activePost]);

  const displayTotalVacancies = useMemo(() => {
    if (!activePost) return '';
    const v = activePost.totalPosts || activePost.totalVacancies;
    if (typeof v === 'string' || typeof v === 'number') return `${v} Posts`;
    if (v && typeof v === 'object') return v.rawText || v.total || '';
    return 'Refer Notification';
  }, [activePost]);

  const displayFeeGeneral = useMemo(() => {
    if (!activePost) return 'Refer Notification';
    if (activePost.fees?.general) return String(activePost.fees.general);
    if (activePost.feeGeneral) return String(activePost.feeGeneral);
    if (activePost.fees?.rawText) return String(activePost.fees.rawText);
    return 'Refer Notification';
  }, [activePost]);

  const displayFeeReserved = useMemo(() => {
    if (!activePost) return 'Exempted / ₹ 0';
    if (activePost.fees?.sc_st) return String(activePost.fees.sc_st);
    if (activePost.feeScSt) return String(activePost.feeScSt);
    if (activePost.fees?.reserved) return String(activePost.fees.reserved);
    return 'Exempted / ₹ 0';
  }, [activePost]);

  const displayPaymentMode = useMemo(() => {
    if (!activePost) return 'Online Payment (Debit/Credit, Net Banking, UPI)';
    if (activePost.fees?.paymentMode) return String(activePost.fees.paymentMode);
    if (activePost.paymentMode) return String(activePost.paymentMode);
    return 'Online Payment (Debit/Credit, Net Banking, UPI)';
  }, [activePost]);

  const vacanciesList = useMemo(() => {
    if (!activePost) return [];
    if (Array.isArray(activePost.vacancies)) return activePost.vacancies;
    if (Array.isArray(activePost.vacancyTable)) return activePost.vacancyTable;
    return [];
  }, [activePost]);

  const isApplicationExpired = useMemo(() => {
    if (!activePost) return false;
    if (activePost.status?.isOutdated) return true;
    if (activePost.lastDate) {
      const parsed = new Date(activePost.lastDate);
      if (!isNaN(parsed.getTime())) {
        const endOfDay = new Date(parsed);
        endOfDay.setHours(23, 59, 59, 999);
        return endOfDay.getTime() < Date.now();
      }
    }
    return false;
  }, [activePost]);

  // 4. Compiled Official Links (Displayed prominently at the bottom of the card)
  const compiledLinks = useMemo(() => {
    if (!activePost) return [];
    const list = [];
    const seenUrls = new Set();

    const addLink = (label, url, isPrimary = false, isPdf = false, isPortal = false) => {
      if (url && typeof url === 'string' && url.trim().startsWith('http') && !seenUrls.has(url.trim())) {
        seenUrls.add(url.trim());
        list.push({ label, url: url.trim(), isPrimary, isPdf, isPortal });
      }
    };

    // Primary Apply / Result / Admit Link
    if (activePost.directUrl) {
      const isResult = activePost.category === 'result';
      const isAdmit = activePost.category === 'admit-card';
      let label = isApplicationExpired
        ? 'Candidate Portal / Login (Registration Over)'
        : 'Apply Online / Candidate Portal';
      if (isResult) label = 'Download Result / Merit List';
      else if (isAdmit) label = 'Download Admit Card / Hall Ticket';
      addLink(label, activePost.directUrl, true, false, false);
    }

    // Important Links Array
    const rawLinks = Array.isArray(activePost.importantLinks)
      ? activePost.importantLinks
      : (Array.isArray(activePost.links) ? activePost.links : []);

    rawLinks.forEach(l => {
      if (typeof l === 'object' && l !== null) {
        const isPdf = Boolean(l.isPdf || (l.url && l.url.toLowerCase().endsWith('.pdf')));
        addLink(l.label || l.title || 'Official Link', l.url, false, isPdf, false);
      } else if (typeof l === 'string') {
        const isPdf = l.toLowerCase().endsWith('.pdf');
        addLink('Official Link', l, false, isPdf, false);
      }
    });

    // Notification PDF
    if (activePost.notificationUrl) {
      addLink('Download Official Notification PDF', activePost.notificationUrl, false, true, false);
    }

    // Official Website
    if (activePost.officialWebsite) {
      addLink('Official Organization Portal', activePost.officialWebsite, false, false, true);
    }

    return list;
  }, [activePost, isApplicationExpired]);

  // 5. Filtered short posts list for quick switcher
  const filteredPosts = useMemo(() => {
    const q = searchFilter.toLowerCase().trim();
    if (!q) return allPosts.slice(0, 12);
    return allPosts.filter(p =>
      p.title?.toLowerCase().includes(q) ||
      p.department?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.slug?.toLowerCase().includes(q)
    );
  }, [allPosts, searchFilter]);

  // 6. Helpers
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

  const clearSelection = () => {
    if (typeof window !== 'undefined') {
      history.pushState('', document.title, window.location.pathname + window.location.search);
    }
    setSelectedSlug('');
  };

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const faqItems = [
    {
      q: 'क्या 10th Marksheet और ID Proof में Name अलग होने पर Form Reject हो सकता है?',
      a: 'हाँ, अगर आपके 10th (Matriculation) Certificate और Photo ID Proof (जैसे Aadhaar Card, PAN Card या Voter ID) में Name, Father Name या Date of Birth की spelling में mismatch है, तो Document Verification (DV) के time candidate को reject किया जा सकता है। Sarkari Form भरते समय हमेशा 10th Marksheet के exact details ही fill करें। अगर ID Proof में गलती है, तो उसे time रहते update करवा लें या board द्वारा approved alternative Photo ID का use करें।'
    },
    {
      q: 'Bank से पैसे कटने के बाद भी Portal पर Status "Pending" दिखे तो क्या करें?',
      a: 'यह server और banking payment gateway के बीच normal time-lag हो सकता है। Bank account से amount debit होने के बाद recruitment portal पर status update होने में थोड़ा time लग सकता है। ऐसी situation में तुरंत panic करके duplicate payment न करें। Portal पर login करके "Double Verification of Payment" या "Check Transaction Status" option का use करें। अगर board द्वारा specified banking hours के बाद भी status update न हो, तो Bank Statement और Transaction Reference ID (UTR) के साथ official helpdesk पर grievance submit करें।'
    },
    {
      q: 'One-Time Registration (OTR) क्या होता है और क्या यह सभी Forms में जरूरी है?',
      a: 'One-Time Registration (OTR) एक centralized candidate profile system है जो कुछ प्रमुख recruitment commissions (जैसे SSC, UPSC, State PSCs) द्वारा use किया जाता है। यह सभी exams के लिए universal mandatory नहीं है, बल्कि केवल उन्हीं boards में लागू होता है जिन्होंने OTR system शुरू किया है। OTR में basic personal और educational details एक बार save हो जाती हैं। OTR registration और profile modification के rules respective commission के official portal guidelines पर depend करते हैं।'
    },
    {
      q: 'Photo और Signature का Size और Format कैसे set करें?',
      a: 'Photo और Signature का exact file size (KB), pixel dimensions और format (JPG/JPEG या Live Webcam capture) हर recruitment board की Official Notification के अनुसार अलग-अलग हो सकता है। जैसे SSC के new portal पर live webcam selfie जरूरी होती है, जबकि Railway या UPSC में scanned passport photo upload करनी होती है। General rule यह है कि background light या plain white रखें, दोनों ears और face clearly visible हों, और signature plain white paper पर running handwriting में करें।'
    },
    {
      q: 'OBC-NCL, EWS या Category Certificate किस Financial Year का valid माना जाता है?',
      a: 'Reservation certificates की validity period और Crucial Cut-off Date recruitment notification में clearly mention होती है। Central Government jobs (जैसे SSC/UPSC) में Government of India की Central OBC List और current Financial Year का certificate जरूरी होता है, जबकि State jobs में state-specific domicile और rules लागू होते हैं। हमेशा form apply करने से पहले notification में दी गई crucial cut-off date को ध्यान से check करें।'
    },
    {
      q: 'क्या हर Sarkari Job में Form Submit होने के बाद Correction Window मिलती है?',
      a: 'नहीं, Correction Window हर recruitment में available नहीं होती। कुछ commissions (जैसे SSC/UPSC) form submission deadline के बाद 2 से 5 days के लिए Edit/Correction portal open करते हैं (जिसमें fixed correction charges लग सकते हैं और कुछ basic fields lock रहती हैं)। वहीं कई state recruitment boards में final submit के बाद किसी भी modification की permission नहीं होती। इसलिए Final Submit करने से पहले Preview Page को thoroughly verify करना सबसे safe तरीका है।'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl flex flex-col gap-6">

        {/* ========================================================================= */}
        {/* TOP CONTROLS & BREADCRUMB */}
        {/* ========================================================================= */}
        <div className="flex items-center justify-between gap-3 text-xs text-foreground-soft font-semibold pb-2 border-b border-border/60">
          {activePost ? (
            <button
              onClick={clearSelection}
              className="flex items-center gap-1.5 hover:text-primary transition-colors py-1 px-2.5 rounded-lg border border-border/70 bg-card hover:border-primary text-foreground"
            >
              <ArrowLeft size={14} /> Back to Application Handbook
            </button>
          ) : (
            <Link
              href="/"
              className="flex items-center gap-1.5 hover:text-primary transition-colors py-1 px-2.5 rounded-lg border border-border/70 bg-card hover:border-primary text-foreground"
            >
              <ArrowLeft size={14} /> Back to Sarkari Result Home
            </Link>
          )}

          <div className="flex items-center gap-2">
            <span className="bg-primary/10 text-primary px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5">
              <Zap size={12} /> Official Portal Gateway
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 1: BELOVED BOX DESIGN (When activePost is present via #slug)      */}
        {/* ========================================================================= */}
        {activePost ? (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">

            {/* 1. MAIN HERO HEADER BOX */}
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

                {isApplicationExpired ? (
                  <span className="bg-danger/15 text-danger text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider flex items-center gap-1">
                    <AlertCircle size={12} /> Registration Closed
                  </span>
                ) : (
                  <span className="bg-success/15 text-success text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck size={12} /> 100% Official
                  </span>
                )}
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

              {/* Registration Closed Notice Banner */}
              {isApplicationExpired && (
                <div className="bg-danger/10 border border-danger/30 rounded-2xl p-4 text-xs font-semibold text-danger flex items-start gap-3 leading-relaxed">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold text-sm block mb-0.5">Registration Closed (अंतिम तिथि समाप्त)</strong>
                    इस भर्ती के लिए ऑनलाइन आवेदन की अंतिम तिथि ({activePost.lastDate || 'अंतिम तिथि'}) समाप्त हो चुकी है। Candidate Portal पर अब केवल Application Printout, Login या आगामी Admit Card / Result अपडेट देखे जा सकते हैं।
                  </div>
                </div>
              )}

              {/* Key Info Stat Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-card-light/60 p-3 rounded-xl border border-border flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-foreground-soft uppercase tracking-wider flex items-center gap-1">
                    <Calendar size={11} /> Application Begin
                  </span>
                  <span className="text-xs font-bold text-foreground truncate">
                    {activePost.startDate || activePost.applicationBegin || activePost.date || 'Available Now'}
                  </span>
                </div>

                <div className="bg-card-light/60 p-3 rounded-xl border border-danger/30 bg-danger/5 flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-danger uppercase tracking-wider flex items-center gap-1">
                    <Clock size={11} /> Last Date to Apply
                  </span>
                  <span className="text-xs font-black text-danger truncate">
                    {activePost.lastDate || 'Refer Notification'} {isApplicationExpired ? '(Closed)' : ''}
                  </span>
                </div>

                <div className="bg-card-light/60 p-3 rounded-xl border border-border flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-foreground-soft uppercase tracking-wider flex items-center gap-1">
                    <GraduationCap size={11} /> Total Vacancies
                  </span>
                  <span className="text-xs font-bold text-primary truncate">
                    {displayTotalVacancies}
                  </span>
                </div>

                <div className="bg-card-light/60 p-3 rounded-xl border border-border flex flex-col gap-1">
                  <span className="text-[10px] font-semibold text-foreground-soft uppercase tracking-wider flex items-center gap-1">
                    <Radio size={11} /> Official Status
                  </span>
                  {isApplicationExpired ? (
                    <span className="text-xs font-bold text-danger truncate flex items-center gap-1">
                      <Clock size={12} /> Closed
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-emerald-500 truncate flex items-center gap-1">
                      <CheckCircle2 size={12} /> Direct Verified
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 2. DATES & FEES SIDE-BY-SIDE GRID */}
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
                    <span className="font-bold text-foreground">{activePost.startDate || activePost.applicationBegin || activePost.date || 'Available Now'}</span>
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
                    <span className="font-bold text-foreground">{displayFeeGeneral}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light">
                    <span className="text-foreground-soft font-medium">SC / ST / PH / Reserved</span>
                    <span className="font-bold text-emerald-500">{displayFeeReserved}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-card-light">
                    <span className="text-foreground-soft font-medium">Payment Mode</span>
                    <span className="font-semibold text-foreground truncate">{displayPaymentMode}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* 3. AGE LIMIT CRITERIA CARD */}
            <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2.5 border-b border-border pb-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                  <UserCheck size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Age Limit Criteria</h3>
                  <p className="text-[11px] text-foreground-muted">
                    {displayAgeAsOn ? `Calculation as on ${displayAgeAsOn}` : 'As per recruitment board norms'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-card-light border border-border flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Minimum Age</span>
                  <span className="text-sm font-extrabold text-foreground">{displayAgeMin}</span>
                </div>

                <div className="p-3 rounded-2xl bg-card-light border border-border flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Maximum Age</span>
                  <span className="text-sm font-extrabold text-foreground">{displayAgeMax}</span>
                </div>

                <div className="p-3 rounded-2xl bg-card-light border border-border flex flex-col gap-0.5">
                  <span className="text-[10px] uppercase font-bold text-foreground-soft tracking-wider">Age Relaxation</span>
                  <span className="text-xs font-semibold text-primary truncate">{displayAgeRelaxation}</span>
                </div>
              </div>
            </div>

            {/* 4. VACANCY DETAILS & ELIGIBILITY TABLE */}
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
                  <span className="text-xs font-extrabold text-primary bg-primary/10 px-3 py-1 rounded-full self-start sm:self-auto">
                    Total: {activePost.totalPosts} Posts
                  </span>
                )}
              </div>

              {vacanciesList.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border bg-card-light/60 text-foreground-soft">
                        <th className="p-3.5 font-bold uppercase tracking-wider text-[10px]">Post Name</th>
                        <th className="p-3.5 font-bold uppercase tracking-wider text-[10px] text-center">Total Posts</th>
                        <th className="p-3.5 font-bold uppercase tracking-wider text-[10px]">Educational Qualification & Criteria</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {vacanciesList.map((v, i) => (
                        <tr key={i} className="hover:bg-card-light/40 transition-colors">
                          <td className="p-3.5 font-bold text-foreground whitespace-nowrap align-top">
                            {v.postName || v.name || v.post || '-'}
                          </td>
                          <td className="p-3.5 font-black text-primary text-center whitespace-nowrap align-top">
                            {v.total || v.posts || v.vacancies || '-'}
                          </td>
                          <td className="p-3.5 text-foreground-soft leading-relaxed align-top">
                            {v.eligibility || v.qualification || v.criteria || 'Refer to the official notification for complete details.'}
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

            {/* 5. OFFICIAL VERIFIED LINKS SECTION (THE STAR COMPONENT AT THE BOTTOM!) */}
            <div className="bg-card p-6 md:p-8 rounded-3xl border-2 border-primary/40 shadow-lg flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <h2 className="text-base md:text-lg font-black text-foreground flex items-center gap-2">
                    <Globe size={18} className="text-primary" />
                    Official Important Links
                  </h2>
                  <p className="text-xs text-foreground-muted mt-0.5">
                    Directly access the official government portal without intermediate ad links.
                  </p>
                </div>
                <span className="text-[10px] font-bold bg-success/15 text-success px-2.5 py-1 rounded-full flex items-center gap-1 w-max">
                  <ShieldCheck size={12} /> Official Verified
                </span>
              </div>

              {/* Links List */}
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
            </div>

            {/* 6. SOCIAL SHARE STRIP */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-card rounded-2xl border border-border">
              <span className="text-xs font-semibold text-foreground-soft flex items-center gap-1.5">
                <Share2 size={14} /> Share Direct Verified Update:
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => shareToWhatsApp(activePost.title, typeof window !== 'undefined' ? window.location.href : '')}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  WhatsApp
                </button>
                <button
                  onClick={() => shareToTelegram(activePost.title, typeof window !== 'undefined' ? window.location.href : '')}
                  className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  Telegram
                </button>
                <button
                  onClick={() => copyText(typeof window !== 'undefined' ? window.location.href : '', 'activeUrl')}
                  className="px-3.5 py-1.5 bg-card-light hover:bg-surface text-foreground border border-border rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  {copiedKey === 'activeUrl' ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  {copiedKey === 'activeUrl' ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* HERO HEADER (When no post is selected) */
          <div className="bg-gradient-to-br from-primary/10 via-surface-elevated to-surface border border-border rounded-3xl p-6 md:p-10 shadow-sm text-center relative overflow-hidden">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold text-primary mb-4">
              <Sparkles size={14} /> Sarkari Result Official Portal 2026
            </div>
            <h1 className="text-2xl md:text-4xl font-black text-foreground mb-4 leading-tight">
              Sarkari Result Apply Online: Direct Official Links & Candidate Handbook
            </h1>
            <p className="text-sm md:text-base text-foreground-soft max-w-2xl mx-auto mb-6 leading-relaxed">
              नवीनतम Government Jobs, Admit Cards और Results के direct official links, step-by-step Online Form filling guide, OTR Registration, Document scanning और Payment refund rules की पूरी जानकारी।
            </p>

            {/* Quick Post Search & Finder */}
            <div className="max-w-xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground-soft" size={18} />
              <input
                type="text"
                placeholder="Search active recruitment (e.g. Bank of Baroda, SSC CHSL, MP Police)..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-card border-2 border-border focus:border-primary rounded-2xl text-sm outline-none transition-all shadow-sm text-foreground"
              />
            </div>

            {/* Search Results Dropdown / Tags if searching */}
            {searchFilter && (
              <div className="max-w-xl mx-auto mt-3 bg-card border border-border rounded-2xl p-3 text-left shadow-lg max-h-60 overflow-y-auto">
                <div className="text-[11px] font-bold text-foreground-soft uppercase px-2 py-1">
                  Found {filteredPosts.length} Active Posts:
                </div>
                {filteredPosts.length === 0 ? (
                  <div className="p-3 text-xs text-foreground-soft text-center">No matching posts found.</div>
                ) : (
                  filteredPosts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectPost(p.slug)}
                      className="w-full text-left px-3 py-2 text-xs font-semibold hover:bg-surface rounded-lg transition-colors flex items-center justify-between text-foreground"
                    >
                      <span className="truncate pr-2">{p.title}</span>
                      <span className="text-[10px] text-primary uppercase font-bold shrink-0">{p.category}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 2: COMPREHENSIVE EVERGREEN MASTER CANDIDATE GUIDE (HINGLISH)      */}
        {/* ========================================================================= */}
        <article className="bg-card border border-border rounded-3xl p-6 md:p-10 shadow-sm space-y-10 text-foreground leading-relaxed mt-4">

          {/* Master Section Header */}
          <div className="border-b border-border pb-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-2">
              <BookOpen size={16} /> Sarkari Online Form Master Handbook & Candidate Rules
            </div>
            <h2 className="text-xl md:text-3xl font-black text-foreground">
              Sarkari Form Online कैसे भरें? Step-by-Step Complete Guide & Rules
            </h2>
            <p className="text-xs md:text-sm text-foreground-soft mt-2 leading-relaxed">
              लाखों candidates हर साल केवल छोटी-छोटी technical गलतियों—जैसे गलत Date of Birth, blurry Photo/Signature, pending Fee payment या गलत Category selection—की वजह से recruitment process से बाहर हो जाते हैं। यह practical Hinglish Guide आपको Official Notification check करने से लेकर Form भरने, Mobile से Apply करने और Exam Day तक की हर process को smoothly complete करने में मदद करेगी।
            </p>
          </div>

          {/* TOP ADVISORY ALERT */}
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-start gap-3 text-xs text-foreground leading-relaxed">
            <Info size={18} className="text-primary shrink-0 mt-0.5" />
            <div>
              <strong>Important Advisory:</strong> हर recruitment commission (जैसे SSC, UPSC, Railway RRB, State PSC, Police Recruitment Boards) के rules, eligibility criteria, portal interface और last dates अलग-अलग होते हैं। किसी भी post के लिए Apply Online करने से पहले department की Official Notification PDF को ध्यान से जरूर पढ़ें।
            </div>
          </div>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 1: Official Notification कैसे Check करें? */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <FileText className="text-primary" size={20} />
              1. Official Notification कैसे Check करें? (Apply करने से पहले 6 Checkpoints)
            </h3>
            <p className="text-sm text-foreground-soft">
              जब भी आप किसी नई government vacancy के लिए <strong>Sarkari Result Form Apply</strong> करने का मन बनाते हैं, तो सबसे पहला और compulsory step होता है board द्वारा release किए गए detailed Official Notification PDF को download करके ध्यान से पढ़ना।
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> Total Vacancies & Category Breakdown:
                </div>
                <p className="text-foreground-soft">कुल कितनी posts हैं और आपकी Category (UR, EWS, OBC, SC, ST, PwBD) में कितनी seats reserved हैं, यह clearly verify करें।</p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> Application Dates & Fee Cutoff:
                </div>
                <p className="text-foreground-soft">Registration start date, online fee payment की last date और server closure का exact time note करें।</p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> Age Limit & Crucial Cut-off Date:
                </div>
                <p className="text-foreground-soft">Age calculation किस specific date के आधार पर होगी और category-wise Age Relaxation के क्या rules हैं।</p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> Exam Pattern & Syllabus:
                </div>
                <p className="text-foreground-soft">Tier-1, Tier-2, Negative Marking scheme, Skill Test और Physical Standards (PST/PET) के requirements समझें।</p>
              </div>
            </div>

            {/* Warning Box: Fake Websites */}
            <div className="p-4 bg-danger/10 border border-danger/25 rounded-2xl text-xs text-foreground flex items-start gap-3">
              <ShieldAlert size={18} className="text-danger shrink-0 mt-0.5" />
              <div>
                <strong className="text-danger">Fake Websites और Cyber Fraud से सावधान:</strong> हमेशा official government domains (जैसे <code className="font-mono bg-danger/10 px-1 py-0.5 rounded text-danger">.gov.in</code> या <code className="font-mono bg-danger/10 px-1 py-0.5 rounded text-danger">.nic.in</code>) या authorized recruitment portal से ही apply करें। किसी भी unverified third-party link पर अपनी personal details, debit card या UPI details share न करें।
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 2: Eligibility Check — Form भरने से पहले */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <UserCheck className="text-emerald-500" size={20} />
              2. Eligibility Check — Form भरने से पहले अपनी Eligibility कैसे Confirm करें?
            </h3>
            <p className="text-sm text-foreground-soft">
              Form भरते समय application fee और time waste न हो, इसके लिए अपनी educational eligibility और conditions की जांच पहले ही कर लें:
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">A</span>
                  Crucial Date पर Age Calculation
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  हर notification में एक fixed cut-off date (जैसे 1st January या 1st August) दी जाती है। आपकी age उसी date के अनुसार calculate होती है। अगर notification में स्पष्ट लिखा है कि "Candidate must be born between DD-MM-YYYY to DD-MM-YYYY", तो अपनी Date of Birth का exact match करें।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">B</span>
                  Educational Qualification: Passing Date vs Appearing Candidates
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  अधिकांश Sarkari Jobs में online application की Last Date तक final degree, diploma या 10th/12th का result declare होना जरूरी होता है। अगर notification में final year के Appearing Candidates को allow नहीं किया गया है, तो incomplete result वाले candidates पात्र नहीं माने जाते।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">C</span>
                  Reservation, State Domicile और Category Certificate
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  State Government jobs में reservation (OBC, SC, ST, EWS) का लाभ आमतौर पर केवल उस State के Domicile (मूल निवासी) candidates को मिलता है; दूसरे states के candidates General (UR) category में apply करते हैं। वहीं Central Jobs (SSC/UPSC/Railway) में Government of India की Central List के format वाला Certificate होना अनिवार्य है।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">D</span>
                  Post-Specific Extra Criteria (Physical / Typing / Computer)
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  कुछ posts जैसे Police या Defence में Height & Chest measurement, Clerk/Steno posts के लिए Typing Speed, या technical jobs के लिए Computer Certificate (जैसे CCC, DCA या ITI) compulsory होता है।
                </p>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 3: Online Form Filling — Complete Step-by-Step */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Layers className="text-primary" size={20} />
              3. Online Form Filling — Complete Step-by-Step (Online Application Form कैसे भरें?)
            </h3>
            <p className="text-sm text-foreground-soft">
              चाहे आप <strong>SSC Form</strong>, <strong>Railway Form</strong>, या किसी भी state का <strong>Government Job Form</strong> भर रहे हों, application process सामान्यतः 10 basic steps में पूरी होती है:
            </p>

            <div className="space-y-2.5 text-xs">
              {[
                {
                  step: '01',
                  title: 'New Registration / OTR (नया पंजीकरण)',
                  desc: 'Portal पर पहली बार आने पर basic details (Name, Mobile, Email, Aadhaar Number) enter करके register करें। कुछ आयोग One-Time Registration (OTR) system use करते हैं जहाँ permanent profile बनती है।'
                },
                {
                  step: '02',
                  title: 'Login & Post Selection (लॉगिन एवं पद चयन)',
                  desc: 'Registration Number / User ID और Password डालकर login करें। Dashboard पर active recruitments में से अपनी post के आगे दिए गए "Apply" button पर click करें।'
                },
                {
                  step: '03',
                  title: 'Personal Details Verification (व्यक्तिगत विवरण)',
                  desc: 'अपना Name, Father Name, Mother Name, Gender और Category verify करें। Name की spelling strictly 10th Class Marksheet के according होनी चाहिए।'
                },
                {
                  step: '04',
                  title: 'Educational Qualification Entry (शैक्षणिक विवरण)',
                  desc: '10th, 12th, Graduation का Board Name, Passing Year, Roll Number, Total Marks और Percentage/CGPA सावधानी से enter करें।'
                },
                {
                  step: '05',
                  title: 'Address & Contact Information (पत्राचार का पता)',
                  desc: 'State, District, Pin Code और Address fill करें। Permanent और Current address same होने पर "Same as Permanent Address" check करें।'
                },
                {
                  step: '06',
                  title: 'Exam Centre Preferences (परीक्षा शहर की प्राथमिकता)',
                  desc: 'अपने nearest और convenient exam cities को 1st, 2nd और 3rd choice पर select करें ताकि travel में परेशानी न हो।'
                },
                {
                  step: '07',
                  title: 'Photo & Signature Upload (फोटो व हस्ताक्षर अपलोड)',
                  desc: 'Notification के guidelines के अनुसार clean photo और signature upload करें (कुछ portals पर live webcam से immediate photo capture होती है)।'
                },
                {
                  step: '08',
                  title: 'Application Form Preview & Audit (पूर्वावलोकन)',
                  desc: 'Final Submit करने से पहले preview screen पर एक-एक column double check करें—Name, DOB और Category को विशेष रूप से verify करें।'
                },
                {
                  step: '09',
                  title: 'Fee Payment (आवेदन शुल्क का भुगतान)',
                  desc: 'अगर आपकी category के लिए fee applicable है, तो Net Banking, Debit/Credit Card या UPI से secure payment complete करें।'
                },
                {
                  step: '10',
                  title: 'Final Confirmation Page & PDF Download (अंतिम सबमिशन)',
                  desc: 'Form successfully submit होने के बाद application form का PDF और fee receipt तुरंत download करके Google Drive या Email पर save करें।'
                }
              ].map((item, idx) => (
                <div key={idx} className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-3">
                  <span className="font-mono font-black text-primary text-sm shrink-0 bg-primary/10 px-2 py-0.5 rounded-lg">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="font-bold text-foreground text-xs">{item.title}</h4>
                    <p className="text-foreground-soft text-[11px] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 4: Mobile से Form कैसे भरें? */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Smartphone className="text-sky-500" size={20} />
              4. Mobile से Form कैसे भरें? (Smartphone Users के लिए Important Tips)
            </h3>
            <p className="text-sm text-foreground-soft">
              अगर आपके पास Laptop या Cyber Cafe की facility नहीं है, तो आप अपने smartphone से भी बिना किसी error के Sarkari Form भर सकते हैं:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 1. Desktop Site Mode Enable करें:
                </div>
                <p className="text-foreground-soft">
                  अपने mobile browser (Google Chrome या Firefox) के top-right 3-dots पर click करके <strong>"Desktop site"</strong> checkbox को enable करें। इससे buttons और dropdowns properly show होंगे।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 2. Camera से direct tilted photo न लें:
                </div>
                <p className="text-foreground-soft">
                  Documents या signature की phone से direct tilted photo खींचने के बजाय किसी document scanner app से 90-degree flat scan करें ताकि shadows न आएं।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 3. Pop-up Blocker को Allow करें:
                </div>
                <p className="text-foreground-soft">
                  Mobile settings में जाकर <strong>"Pop-ups and redirects"</strong> को Allow रखें, ताकि payment gateway और bank OTP page smoothly redirect हो सके।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 4. Background Heavy Apps बंद करें:
                </div>
                <p className="text-foreground-soft">
                  Sarkari portals heavy scripts use करते हैं। Phone की RAM free रखने के लिए form भरते time background apps और extra tabs close कर दें।
                </p>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 5: Photo & Signature Rules (Notification-Specific) */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Camera className="text-amber-500" size={20} />
              5. Photo & Signature Rules: Rejection से कैसे बचें? (Photo Signature Resize कैसे करें?)
            </h3>
            <p className="text-sm text-foreground-soft">
              Photo और Signature सरकारी फॉर्म्स में application form reject होने का सबसे primary reason होते हैं।
            </p>

            {/* Crucial Nuance Note */}
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
              <strong>Note (Notification-Specific Rules):</strong> Photo और Signature का exact file size (KB), dimensions, pixel ratio और format (JPG/JPEG या Live Webcam capture) हर recruitment board के अनुसार अलग-अलग हो सकता है। जैसे SSC के new portal पर live webcam selfie जरूरी है, जबकि Railway या UPSC में scanned passport photo upload करनी होती है। हमेशा official notification के guidelines follow करें।
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-foreground flex items-center gap-1.5 text-sm">
                  <Eye size={16} className="text-primary" /> Passport Photo Guidelines:
                </div>
                <ul className="space-y-1.5 text-foreground-soft list-disc list-inside">
                  <li>Background हमेशा light या plain white रखें।</li>
                  <li>Face और दोनों ears 80% frame में clearly visible होने चाहिए।</li>
                  <li>Cap, goggles, sunglasses या mask पहनकर photo upload करना strictly prohibited है।</li>
                  <li>Photo 3 महीने से ज्यादा पुरानी नहीं होनी चाहिए।</li>
                  <li>Blurry, dark या inverted photo upload न करें।</li>
                </ul>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-foreground flex items-center gap-1.5 text-sm">
                  <FileText size={16} className="text-emerald-500" /> Signature Guidelines:
                </div>
                <ul className="space-y-1.5 text-foreground-soft list-disc list-inside">
                  <li>Plain white unruled paper पर blue या black ballpoint pen से sign करें।</li>
                  <li>Signature कभी भी ALL CAPITAL LETTERS में न करें; running handwriting मान्य होती है।</li>
                  <li>Crop करते समय signature box के चारों तरफ extra white space न छोड़ें।</li>
                  <li>Crop करते time phone की shadow कागज पर न आने दें।</li>
                </ul>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 6: Payment Problems & Resolution */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <CreditCard className="text-rose-500" size={20} />
              6. Payment Problems & Resolution: Bank से पैसे कटने पर क्या करें?
            </h3>
            <p className="text-sm text-foreground-soft">
              Online fee pay करते समय server load या gateway timeout की वजह से amount debit होने के बाद भी status "Fee Pending" दिखना एक common issue है:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-rose-500 flex items-center gap-1.5 text-sm">
                  <AlertCircle size={16} /> Avoid Instant Duplicate Payment:
                </div>
                <p className="text-foreground-soft leading-relaxed">
                  Bank account से paise debit होने के 5 या 10 minutes के भीतर तुरंत दोबारा payment न करें। इससे double deduction हो सकता है और refund में लंबा time लग सकता है।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-emerald-500 flex items-center gap-1.5 text-sm">
                  <CheckCircle2 size={16} /> Right & Safe Procedure:
                </div>
                <p className="text-foreground-soft leading-relaxed">
                  Recruitment portal पर login करके <strong>"Double Verification of Payment"</strong> या <strong>"Check Payment Status"</strong> link पर click करें। Banking gateway और portal के बीच data reconcile होने में थोड़ा time लग सकता है।
                </p>
              </div>
            </div>

            <div className="p-4 bg-card-light rounded-2xl border border-border text-xs space-y-2 text-foreground-soft">
              <div className="font-bold text-foreground text-xs flex items-center gap-1.5">
                <RotateCcw size={14} className="text-primary" /> If Status Still Shows Pending:
              </div>
              <p>
                अगर board द्वारा specified banking hours के बाद भी status "Success / Paid" न हो और bank में भी refund न आए, तो portal के <strong>Payment Helpdesk / Grievance</strong> पर Bank Statement, Transaction Reference Number (UTR), और Registration ID के साथ complaint email भेजें।
              </p>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 7: Form Submit होने के बाद क्या करें? */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Download className="text-emerald-500" size={20} />
              7. Form Submit होने के बाद क्या करें? (Post-Submission Safety Checklist)
            </h3>
            <p className="text-sm text-foreground-soft">
              Form submit हो जाना ही काफी नहीं है; future verification के लिए निम्नलिखित records सुरक्षित रखना जरूरी है:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Registration ID & Password:</strong> इसे अपनी personal diary या password manager में secure नोट करें।</span>
              </div>
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Final Submitted Application PDF:</strong> Form का full printout PDF Google Drive / Email पर save करें।</span>
              </div>
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Fee Payment Receipt:</strong> Transaction ID युक्त receipt का screenshot या PDF संभालकर रखें।</span>
              </div>
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Exam Dates Calendar:</strong> Admit Card release date और exam month का calendar reminder लगा लें।</span>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 8: Correction Window Rules */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <RotateCcw className="text-indigo-500" size={20} />
              8. Correction Window Rules (Application Form Correction कैसे करें?)
            </h3>
            <p className="text-sm text-foreground-soft">
              अगर form submit करते समय कोई गलती हो जाए, तो correction के संदर्भ में नियम निम्नलिखित हैं:
            </p>

            <div className="bg-card-light rounded-2xl p-5 border border-border text-xs space-y-3 text-foreground-soft leading-relaxed">
              <div className="font-bold text-foreground text-sm flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                Correction हर भर्ती में available नहीं होती:
              </div>
              <p>
                यह ध्यान रखना बेहद जरूरी है कि <strong>Correction Facility हर recruitment में उपलब्ध नहीं होती</strong>। कुछ आयोग (जैसे SSC/UPSC) application deadline खत्म होने के बाद 2 से 5 days के लिए <em>Edit / Correction Window</em> खोलते हैं, जबकि कई state recruitment boards में final submit के बाद किसी भी modification की अनुमति बिल्कुल नहीं होती।
              </p>
              <p>
                <strong>Correction Fees & Locked Fields:</strong> जहाँ correction allow होती है, वहाँ commission rules के अनुसार Name, DOB या Mobile Number जैसी basic fields lock हो सकती हैं और details modify करने के लिए designated correction charge pay करना पड़ सकता है।
              </p>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 9: Admit Card से लेकर Exam Day तक */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Award className="text-primary" size={20} />
              9. Admit Card से लेकर Exam Day तक: Exam Centre पर क्या ले जाएं?
            </h3>
            <p className="text-sm text-foreground-soft">
              Exam day पर केंद्र पर जाने से पहले इन mandatory guidelines का पालन जरूर करें:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-500" /> 1. Original Photo ID Proof:
                </div>
                <p className="text-foreground-soft">
                  Aadhaar Card, PAN Card, Voter ID, या Passport का original document, जिसमें Name और Date of Birth Admit Card से 100% match करती हो।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-500" /> 2. Extra Passport Photos:
                </div>
                <p className="text-foreground-soft">
                  कम से कम 2 वही passport size photos जो form भरते समय upload की थीं (attendance sheet और biometric verification के लिए)।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <Clock size={15} className="text-amber-500" /> 3. Reporting Time & Gate Closure:
                </div>
                <p className="text-foreground-soft">
                  Gate closing time से कम से कम 45 minutes पहले centre पहुंचें। Gate बंद होने के बाद 1 minute का भी delay allow नहीं किया जाता।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <AlertCircle size={15} className="text-rose-500" /> 4. Prohibited Items (वर्जित वस्तुएं):
                </div>
                <p className="text-foreground-soft">
                  Smartwatch, mobile phone, Bluetooth devices, calculator, belt, metallic jewelry और paper sheets exam hall में ले जाना strictly banned है।
                </p>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 10: Common Mistakes to Avoid */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <AlertTriangle className="text-amber-500" size={20} />
              10. Common Mistakes: 8 आम गलतियां जिनसे हर हाल में बचें
            </h3>
            <p className="text-sm text-foreground-soft">
              सरकारी नौकरी का फॉर्म भरते समय छात्र अक्सर निम्नलिखित गलतियां कर बैठते हैं:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                { title: 'Wrong Date of Birth', text: '10th Marksheet के बजाय Aadhaar या अंदाजे से date of birth fill कर देना।' },
                { title: 'Wrong Category Selection', text: 'Central List और State List का difference समझे बिना गलत category चुनना।' },
                { title: 'CGPA to Percentage Error', text: 'Board के official formula के बिना गलत percentage calculate करके डालना।' },
                { title: 'Inconvenient Exam Centre', text: 'जल्दबाजी में दूर के exam centres को first choice पर select कर लेना।' },
                { title: 'Blurry या Inverted Photo', text: 'Phone camera की shadow वाली या बिना white background की photo upload करना।' },
                { title: 'Inactive Mobile / Email', text: 'Cyber cafe वाले का email या बंद होने वाला temporary mobile number डालना।' },
                { title: 'Waiting for Last Date', text: 'Last Date के final 3 days में apply करना जब server heavily down हो जाता है।' },
                { title: 'Panic Duplicate Payment', text: 'Fee pending दिखते ही बिना bank statement check किए बार-बार payment करना।' }
              ].map((m, mIdx) => (
                <div key={mIdx} className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-danger/10 text-danger font-bold flex items-center justify-center shrink-0 text-[10px]">
                    {mIdx + 1}
                  </span>
                  <div>
                    <strong className="text-foreground block">{m.title}</strong>
                    <span className="text-foreground-soft text-[11px]">{m.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 11: Interactive FAQs */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <HelpCircle size={16} /> अक्सर पूछे जाने वाले सवाल
            </div>
            <h3 className="text-lg md:text-xl font-bold text-foreground">
              Frequently Asked Questions (FAQ)
            </h3>

            <div className="space-y-3">
              {faqItems.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="border border-border rounded-xl overflow-hidden bg-card-light transition-all"
                  >
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full text-left p-4 flex items-center justify-between gap-3 text-xs md:text-sm font-bold text-foreground hover:bg-surface transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-primary font-mono">Q{idx + 1}.</span> {item.q}
                      </span>
                      {isOpen ? <ChevronUp size={16} className="text-primary shrink-0" /> : <ChevronDown size={16} className="text-foreground-soft shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="p-4 pt-0 text-xs text-foreground-soft leading-relaxed border-t border-border/40 bg-card/40">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 12: OFFICIAL IMPORTANT DISCLAIMER */}
          {/* ------------------------------------------------------------------------- */}
          <section className="p-5 md:p-6 bg-card-light border-2 border-border/80 rounded-2xl text-xs space-y-2 text-foreground-soft">
            <div className="font-bold text-foreground flex items-center gap-2 text-sm">
              <ShieldCheck size={18} className="text-primary" />
              महत्वपूर्ण अस्वीकरण (Important Official Disclaimer)
            </div>
            <p className="leading-relaxed">
              <strong>महत्वपूर्ण:</strong> Application fee, photo/signature specifications, OTR requirements, correction facility, document requirements और अन्य नियम भर्ती एवं आयोग के अनुसार अलग-अलग हो सकते हैं। Form भरने से पहले संबंधित भर्ती की official notification और official application portal पर दिए गए नवीनतम निर्देश अवश्य पढ़ें।
            </p>
            <p className="text-[11px] text-foreground-muted">
              SarkariResultCorner.com केवल candidates की सुविधा के लिए verified official links और general guidance provide करता है। किसी भी discrepancy या dispute की स्थिति में recruitment board की official notification और authority का decision ही final और binding होगा।
            </p>
          </section>

        </article>

        {/* Quick Back to Top Link */}
        <div className="text-center py-4">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            ↑ Back to Top / Check Active Posts
          </button>
        </div>

      </main>

      <Footer />
    </div>
  );
}
