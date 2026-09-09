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
  Award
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

      // Check Hash first (#ssc-chsl)
      const hash = window.location.hash.replace(/^#/, '').trim();
      if (hash) {
        setSelectedSlug(hash);
        return;
      }

      // Check Query Params (?slug=... or ?post=...)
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

  // 3. Safe Field Parsers (Prevents React crashes when fields are objects)
  const displayAge = useMemo(() => {
    if (!activePost) return '';
    if (typeof activePost.ageLimit === 'string') return activePost.ageLimit;
    if (activePost.ageLimit && typeof activePost.ageLimit === 'object') {
      if (activePost.ageLimit.rawText) return String(activePost.ageLimit.rawText);
      if (activePost.ageLimit.min && activePost.ageLimit.max) {
        return `${activePost.ageLimit.min}-${activePost.ageLimit.max} Years`;
      }
    }
    if (activePost.minAge && activePost.maxAge) {
      return `${activePost.minAge}-${activePost.maxAge} Years`;
    }
    return 'As per rules';
  }, [activePost]);

  const displayVacancies = useMemo(() => {
    if (!activePost) return '';
    const val = activePost.totalVacancies || activePost.totalPosts;
    if (typeof val === 'string' || typeof val === 'number') return String(val);
    if (val && typeof val === 'object') return String(val.rawText || val.total || '');
    return '';
  }, [activePost]);

  const displayLastDate = useMemo(() => {
    if (!activePost) return '';
    const d = activePost.lastDate || activePost.endDate;
    if (typeof d === 'string') return d;
    if (d && typeof d === 'object') return String(d.rawText || '');
    return 'Check Notification';
  }, [activePost]);

  const displayFeeGeneral = useMemo(() => {
    if (!activePost) return 'Check Notification';
    if (activePost.feeGeneral && typeof activePost.feeGeneral === 'string') return activePost.feeGeneral;
    if (activePost.fees?.general) return String(activePost.fees.general);
    if (activePost.fees?.rawText) return String(activePost.fees.rawText);
    return 'Check Notification';
  }, [activePost]);

  const displayFeeReserved = useMemo(() => {
    if (!activePost) return 'Check Notification';
    if (activePost.feeReserved && typeof activePost.feeReserved === 'string') return activePost.feeReserved;
    if (activePost.fees?.sc_st) return String(activePost.fees.sc_st);
    if (activePost.fees?.reserved) return String(activePost.fees.reserved);
    return 'Check Notification';
  }, [activePost]);

  const displayPaymentMode = useMemo(() => {
    if (!activePost) return 'Online Payment (Debit/Credit, UPI, Net Banking)';
    if (activePost.paymentMode && typeof activePost.paymentMode === 'string') return activePost.paymentMode;
    if (activePost.fees?.paymentMode) return String(activePost.fees.paymentMode);
    return 'Online Payment (Debit/Credit, UPI, Net Banking)';
  }, [activePost]);

  const vacanciesList = useMemo(() => {
    if (!activePost) return [];
    if (Array.isArray(activePost.vacancyTable)) return activePost.vacancyTable;
    if (Array.isArray(activePost.vacancies)) return activePost.vacancies;
    return [];
  }, [activePost]);

  // 4. Safe Links Parser
  const compiledLinks = useMemo(() => {
    if (!activePost) return [];
    const list = [];
    const seenUrls = new Set();

    const addLink = (label, url, isPrimary = false) => {
      if (url && typeof url === 'string' && url.trim().startsWith('http') && !seenUrls.has(url.trim())) {
        seenUrls.add(url.trim());
        list.push({ label, url: url.trim(), isPrimary });
      }
    };

    // Primary Action Link
    if (activePost.directUrl) {
      const isResult = activePost.category === 'result';
      const isAdmit = activePost.category === 'admit-card';
      let label = 'Apply Online / Official Portal Link';
      if (isResult) label = 'Check Result / Download Scorecard';
      else if (isAdmit) label = 'Download Admit Card / Hall Ticket';
      addLink(label, activePost.directUrl, true);
    }

    // Important Links
    const rawLinks = Array.isArray(activePost.importantLinks)
      ? activePost.importantLinks
      : (Array.isArray(activePost.links) ? activePost.links : []);

    rawLinks.forEach(l => {
      if (typeof l === 'object' && l !== null) {
        addLink(l.label || l.title || 'Official Link', l.url, false);
      } else if (typeof l === 'string') {
        addLink('Official Link', l, false);
      }
    });

    // Notification URL
    if (activePost.notificationUrl) {
      addLink('Download Notification PDF', activePost.notificationUrl, false);
    }

    // Official Website
    if (activePost.officialWebsite) {
      addLink('Official Organization Website', activePost.officialWebsite, false);
    }

    return list;
  }, [activePost]);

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
    const shareText = encodeURIComponent(`*${title}*\nOfficial details aur direct apply link:\n${url}`);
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

  const categoryColor = {
    'job': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    'admit-card': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    'result': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    'answer-key': 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    'syllabus': 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    'admission': 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
  }[activePost?.category] || 'bg-primary/10 text-primary border-primary/20';

  const faqItems = [
    {
      q: 'क्या 10th की Marksheet और Aadhaar Card में नाम अलग होने पर Form Reject हो जाएगा?',
      a: 'हाँ, अगर आपके 10th Certificate और Aadhaar Card में नाम, पिता का नाम या Date of Birth में Spelling की गलती है, तो Document Verification (DV) के समय भारी समस्या हो सकती है। इसलिए Sarkari Form भरते समय हमेशा 10th (Matriculation) Marksheet के अनुसार ही Exact नाम भरें। यदि Aadhaar में गलती है, तो उसे नजदीकी Aadhaar Enrolment Centre पर जाकर तुरंत Update करा लें या Form में Secondary Photo ID (जैसे PAN Card, Voter ID, Passport) का चयन करें।'
    },
    {
      q: 'Payment कटने के बाद भी Form पर "Pending" या "Incomplete" दिखे तो क्या करें?',
      a: 'यह सबसे आम समस्या है! बैंक से पैसा कटते ही सर्वर पर अपडेट होने में कई बार 24 से 48 घंटे (Banking Hours) का समय लगता है। ऐसी स्थिति में कभी भी तुरंत दोबारा Payment न करें। अपने Recruitment Portal पर जाकर "Double Verification of Payment" या "Check Transaction Status" बटन पर क्लिक करें। यदि 48 घंटे बाद भी Status अपडेट न हो और बैंक में पैसा रिफंड न आए, तब पोर्टल के Helpdesk Grievance में Transaction Reference Number और बैंक स्टेटमेंट के साथ शिकायत दर्ज करें।'
    },
    {
      q: 'One-Time Registration (OTR) क्या होता है और इसमें गलतियां कैसे सुधारें?',
      a: 'OTR (One-Time Registration) एक केंद्रीय डिजिटल प्रोफाइल सिस्टम है जो SSC, UPSC, UPPSC और BPSC जैसे भर्ती आयोगों द्वारा उपयोग किया जाता है। एक बार OTR बन जाने के बाद आपकी बेसिक डिटेल्स हर फॉर्म में ऑटो-फिल हो जाती हैं। यदि OTR में कोई गलती हो गई है, तो आयोग द्वारा दी जाने वाली "Edit OTR / Modify Profile" सुविधा का उपयोग करें। ध्यान रहे कि कुछ आयोग OTR में संशोधन केवल सीमित संख्या (जैसे 1 या 2 बार) तक ही अनुमति देते हैं, इसलिए हर विवरण बहुत ध्यान से जांचकर सबमिट करें।'
    },
    {
      q: 'Photo और Signature का Size मोबाइल से 20KB से 50KB के बीच कैसे सेट करें?',
      a: 'सरकारी फॉर्म्स में फोटो का साइज 20KB–50KB और सिग्नेचर 10KB–20KB (JPEG/JPG फॉर्मेट) में मांगा जाता है। मोबाइल से सही साइज बनाने के लिए: (1) किसी भी फ्री ऑनलाइन टूल जैसे Image Resizer या Sarkari Result Corner के इमेज टूल का उपयोग करें। (2) फोटो का बैकग्राउंड हमेशा हल्का (Light/White) रखें। (3) फोटो में दोनों कान स्पष्ट दिखने चाहिए और कोई चश्मा या टोपी नहीं होनी चाहिए। (4) सिग्नेचर केवल सादे सफेद कागज पर नीले या काले पेन से स्पष्ट करें, मोबाइल से क्रॉप करते समय कोई छाया (Shadow) न आने दें।'
    },
    {
      q: 'OBC-NCL और EWS Certificate किस Financial Year का मान्य माना जाता है?',
      a: 'OBC Non-Creamy Layer (NCL) और EWS सर्टिफिकेट के नियम बहुत सख्त होते हैं। हमेशा ध्यान रखें कि सर्टिफिकेट वर्तमान वित्तीय वर्ष (Financial Year) का होना चाहिए और संबंधित भर्ती नोटिफिकेशन की "Crucial Date" (आवेदन की अंतिम तिथि) से पहले का जारी होना चाहिए। यदि आपके पास क्रूशियल डेट के बाद का सर्टिफिकेट होगा, तो आयोग आपको जनरल (UR) कैटेगरी में डाल देगा या आपकी उम्मीदवारी रद्द कर सकता है।'
    },
    {
      q: 'Admit Card पर फोटो या सिग्नेचर गायब होने पर परीक्षा केंद्र में क्या ले जाना अनिवार्य है?',
      a: 'यदि आपके एडमिट कार्ड पर फोटो या हस्ताक्षर धुंधला है या प्रिंट नहीं हुआ है, तो तुरंत घबराएं नहीं। अपने साथ 2 नवीनतम पासपोर्ट साइज फोटो (वही फोटो जो फॉर्म में अपलोड की थी), एक ओरिजिनल फोटो पहचान पत्र (Aadhaar/PAN/Voter ID), और पहचान पत्र की 2 फोटोकॉपी लेकर परीक्षा केंद्र पर रिपोर्टिंग टाइम से 45 मिनट पहले पहुंचें। वहां Centre Superintendent / Invigilator से मिलकर Undertaking Form भरकर आप परीक्षा में आसानी से बैठ सकते हैं।'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-6 max-w-5xl flex flex-col gap-8">

        {/* ========================================================================= */}
        {/* SECTION 1: DYNAMIC TOP JOB CARD (If activePost is present via #slug)      */}
        {/* ========================================================================= */}
        {activePost ? (
          <div className="bg-card border-2 border-primary/30 rounded-2xl p-5 md:p-8 shadow-xl relative overflow-hidden transition-all animate-in fade-in duration-300">
            {/* Top Accent Bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-emerald-500 to-amber-500" />

            {/* Close / Return button */}
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className={`px-3 py-1 text-xs font-bold uppercase rounded-full border ${categoryColor}`}>
                {activePost.category || 'Recruitment'} Update
              </span>
              <button
                onClick={clearSelection}
                className="text-xs text-foreground-soft hover:text-foreground flex items-center gap-1 bg-surface-elevated px-2.5 py-1 rounded-md border border-border hover:border-primary transition-all"
                title="Browse Full Application Guide"
              >
                <ArrowLeft size={13} /> View Full Guide
              </button>
            </div>

            {/* Post Title */}
            <h1 className="text-xl md:text-2xl font-black text-foreground mb-3 leading-snug">
              {activePost.title}
            </h1>

            {/* Quick Metrics Strip */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-foreground-soft mb-6 pb-4 border-b border-border">
              {displayVacancies && (
                <span className="flex items-center gap-1 font-semibold text-foreground">
                  <UserCheck size={14} className="text-primary" /> {displayVacancies} Posts
                </span>
              )}
              {displayAge && (
                <span className="flex items-center gap-1 font-semibold text-foreground">
                  <Clock size={14} className="text-amber-500" /> Age: {displayAge}
                </span>
              )}
              {displayLastDate && (
                <span className="flex items-center gap-1 font-semibold text-rose-500">
                  <Calendar size={14} /> Last Date: {displayLastDate}
                </span>
              )}
            </div>

            {/* PRIMARY ACTION BUTTONS (Direct Verified Links) */}
            <div className="bg-surface-elevated rounded-xl p-4 border border-border mb-6">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck size={18} className="text-emerald-500" />
                <h3 className="text-sm font-bold text-foreground">
                  Official Verification & Direct Application Links
                </h3>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {compiledLinks.length > 0 ? (
                  compiledLinks.map((link, idx) => {
                    const isPrimary = link.isPrimary || idx === 0;
                    return (
                      <a
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95 ${
                          isPrimary
                            ? 'bg-gradient-to-r from-primary to-emerald-600 hover:from-primary-hover hover:to-emerald-700 text-white shadow-primary/20'
                            : 'bg-card hover:bg-surface border border-border text-foreground'
                        }`}
                      >
                        {isPrimary ? <Zap size={16} /> : <FileText size={16} />}
                        <span>{link.label}</span>
                        <ExternalLink size={14} className="opacity-70" />
                      </a>
                    );
                  })
                ) : (
                  <div className="p-3 text-xs text-foreground-soft">
                    Links are being verified. Check official website below.
                  </div>
                )}
              </div>
            </div>

            {/* DETAILS GRID (Dates, Fees, Eligibility) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mb-6">
              {/* Important Dates */}
              <div className="bg-surface-elevated rounded-xl p-4 border border-border">
                <h4 className="font-bold text-foreground mb-2.5 flex items-center gap-1.5 text-xs uppercase tracking-wider text-primary">
                  <Calendar size={14} /> Important Dates
                </h4>
                <div className="space-y-1.5 text-foreground-soft">
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span>Application Begin:</span>
                    <strong className="text-foreground">{activePost.applicationBegin || activePost.startDate || 'Check Notification'}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span>Last Date to Apply:</span>
                    <strong className="text-rose-500 font-bold">{displayLastDate}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span>Fee Payment Last Date:</span>
                    <strong className="text-foreground">{activePost.feeLastDate || displayLastDate}</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Exam Date:</span>
                    <strong className="text-foreground">{activePost.examDate || 'Notify Soon'}</strong>
                  </div>
                </div>
              </div>

              {/* Application Fee */}
              <div className="bg-surface-elevated rounded-xl p-4 border border-border">
                <h4 className="font-bold text-foreground mb-2.5 flex items-center gap-1.5 text-xs uppercase tracking-wider text-emerald-500">
                  <CreditCard size={14} /> Application Fee
                </h4>
                <div className="space-y-1.5 text-foreground-soft">
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span>General / OBC / EWS:</span>
                    <strong className="text-foreground">{displayFeeGeneral}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span>SC / ST / PH:</span>
                    <strong className="text-foreground">{displayFeeReserved}</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Payment Mode:</span>
                    <strong className="text-foreground">{displayPaymentMode}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Vacancy Details Table (If Available) */}
            {vacanciesList.length > 0 && (
              <div className="bg-surface-elevated rounded-xl p-4 border border-border mb-6">
                <h4 className="font-bold text-foreground mb-3 flex items-center gap-1.5 text-xs uppercase tracking-wider text-primary">
                  <GraduationCap size={15} /> Vacancy Details & Eligibility Criteria
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border text-foreground-soft bg-surface">
                        <th className="p-2.5 font-bold">Post Name</th>
                        <th className="p-2.5 font-bold">Total Posts</th>
                        <th className="p-2.5 font-bold">Eligibility & Criteria</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vacanciesList.map((row, rIdx) => {
                        const postName = typeof row === 'object' && row !== null ? (row.postName || row.name || row.post || '-') : String(row);
                        const total = typeof row === 'object' && row !== null ? (row.total || row.posts || row.vacancies || '-') : '-';
                        const eligibility = typeof row === 'object' && row !== null ? (row.eligibility || row.qualification || row.criteria || '-') : '-';
                        return (
                          <tr key={rIdx} className="border-b border-border/50 hover:bg-surface/50">
                            <td className="p-2.5 font-semibold text-foreground">{postName}</td>
                            <td className="p-2.5 font-bold text-primary">{total}</td>
                            <td className="p-2.5 text-foreground-soft">{eligibility}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Social Share & Bottom Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-foreground-soft font-semibold">
                <Share2 size={14} /> Share Direct Link:
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => shareToWhatsApp(activePost.title, typeof window !== 'undefined' ? window.location.href : '')}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  WhatsApp
                </button>
                <button
                  onClick={() => shareToTelegram(activePost.title, typeof window !== 'undefined' ? window.location.href : '')}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  Telegram
                </button>
                <button
                  onClick={() => copyText(typeof window !== 'undefined' ? window.location.href : '', 'postUrl')}
                  className="px-3 py-1.5 bg-surface-elevated hover:bg-surface text-foreground border border-border rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  {copiedKey === 'postUrl' ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                  {copiedKey === 'postUrl' ? 'Copied!' : 'Copy Link'}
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
              Sarkari Result Apply Online: Direct Links & Master Guide
            </h1>
            <p className="text-sm md:text-base text-foreground-soft max-w-2xl mx-auto mb-6 leading-relaxed">
              नवीनतम सरकारी नौकरी, एडमिट कार्ड एवं रिजल्ट्स के सीधे ऑफिशियल लिंक्स, OTR रजिस्ट्रेशन एवं फॉर्म भरने की विस्तृत गाइड।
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
        {/* SECTION 2: 1400+ WORDS COMPREHENSIVE HINGLISH CANDIDATE MASTER GUIDE      */}
        {/* ========================================================================= */}
        <article className="bg-card border border-border rounded-3xl p-6 md:p-10 shadow-sm space-y-8 text-foreground leading-relaxed">

          {/* Section Header */}
          <div className="border-b border-border pb-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-2">
              <BookOpen size={16} /> Sarkari Online Form Handbook 2026
            </div>
            <h2 className="text-xl md:text-3xl font-black text-foreground">
              Sarkari Form Online कैसे भरें? Step-by-Step Complete Guide & Document Rules
            </h2>
            <p className="text-xs md:text-sm text-foreground-soft mt-2">
              लाखों छात्र हर साल केवल छोटी-छोटी गलतियों (जैसे गलत Photo Size, Signature में छाया, या OTR की त्रुटि) के कारण सरकारी परीक्षा से बाहर हो जाते हैं। यह Comprehensive Guide आपको फॉर्म भरने से लेकर Admit Card डाउनलोड करने तक की हर प्रक्रिया को सुरक्षित और सही तरीके से पूरा करने में मदद करेगी।
            </p>
          </div>

          {/* Module 1: Pre-requisites */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Layers className="text-primary" size={20} />
              1. Form Apply करने से पहले की अनिवार्य Checklist
            </h3>
            <p className="text-sm text-foreground-soft">
              किसी भी सरकारी भर्ती (जैसे SSC, Railway, UPSC, Banking, या State Police) का Online Application Form भरने से पहले यह सुनिश्चित करें कि आपके पास निम्नलिखित मूल दस्तावेज तैयार हैं:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <li className="p-3.5 bg-surface-elevated rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>10th (Matriculation) Certificate:</strong> नाम, पिता का नाम, और Date of Birth इसी के अनुसार भरा जाएगा।</span>
              </li>
              <li className="p-3.5 bg-surface-elevated rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Valid Photo ID (Aadhaar / PAN / Voter ID):</strong> पहचान संख्या और पता बिल्कुल स्पष्ट होना चाहिए।</span>
              </li>
              <li className="p-3.5 bg-surface-elevated rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Active Mobile Number & Email ID:</strong> पूरे भर्ती चक्र (Joining तक) इसे चालू रखना अनिवार्य है।</span>
              </li>
              <li className="p-3.5 bg-surface-elevated rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Category Certificate (OBC-NCL / EWS / SC / ST):</strong> यह वर्तमान Financial Year का होना चाहिए।</span>
              </li>
            </ul>
          </section>

          {/* Module 2: OTR */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <UserCheck className="text-emerald-500" size={20} />
              2. One-Time Registration (OTR) क्या है और इसे कैसे पूरा करें?
            </h3>
            <p className="text-sm text-foreground-soft">
              आजकल अधिकांश बड़े भर्ती आयोग (जैसे <strong>Staff Selection Commission (SSC)</strong>, <strong>UPSC</strong>, <strong>UPPSC</strong>, और <strong>BPSC</strong>) ने OTR प्रणाली अनिवार्य कर दी है। OTR का मुख्य उद्देश्य यह है कि उम्मीदवार को अपनी मूल शैक्षणिक और व्यक्तिगत जानकारी बार-बार न भरनी पड़े।
            </p>
            <div className="bg-surface-elevated rounded-2xl p-5 border border-border space-y-3 text-xs">
              <div className="font-bold text-foreground text-sm flex items-center gap-1.5">
                <Zap size={15} className="text-amber-500" /> OTR Registration के 4 मुख्य चरण:
              </div>
              <ol className="list-decimal list-inside space-y-2 text-foreground-soft leading-relaxed pl-1">
                <li><strong>Aadhaar Verification:</strong> सबसे पहले अपने Aadhaar Number को OTP के माध्यम से वेरीफाई करें। यदि आधार नहीं है, तो अन्य Photo ID दर्ज करें।</li>
                <li><strong>Basic Profile Details:</strong> अपना नाम, पिता का नाम, माता का नाम, लिंग, और जन्मतिथि भरें। ध्यान रहे कि नाम के आगे Mr., Mrs., या Shri न लगाएं।</li>
                <li><strong>Contact & Address:</strong> स्थायी पता (Permanent Address) और पत्राचार का पता (Correspondence Address) सावधानी से भरें।</li>
                <li><strong>OTR ID Generation:</strong> रजिस्ट्रेशन पूरा होते ही आपकी स्क्रीन पर एक 14 या 16 अंकों की <strong>OTR ID</strong> और <strong>Password</strong> जनरेट होगा, जिसे सुरक्षित नोट कर लें।</li>
              </ol>
            </div>
          </section>

          {/* Module 3: Photo & Signature Resizing */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Camera className="text-amber-500" size={20} />
              3. Photo & Signature Resizing Mastery: Rejection से कैसे बचें?
            </h3>
            <p className="text-sm text-foreground-soft">
              सरकारी फॉर्म निरस्त (Reject) होने का सबसे बड़ा कारण गलत फॉर्मेट या अनुचित साइज में फोटो और सिग्नेचर अपलोड करना होता है। आयोगों के सख्त नियमों का पालन निम्नलिखित तालिकानुसार करें:
            </p>

            {/* Specifications Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-border rounded-xl overflow-hidden">
                <thead className="bg-surface text-foreground font-bold border-b border-border">
                  <tr>
                    <th className="p-3">दस्तावेज (Document)</th>
                    <th className="p-3">स्वीकृत फाइल साइज</th>
                    <th className="p-3">अनुशंसित Dimensions</th>
                    <th className="p-3">अनिवार्य नियम</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-foreground-soft">
                  <tr className="hover:bg-surface/40">
                    <td className="p-3 font-semibold text-foreground">Passport Size Photo</td>
                    <td className="p-3 font-bold text-primary">20 KB – 50 KB</td>
                    <td className="p-3">3.5 cm x 4.5 cm (138 x 177 px)</td>
                    <td className="p-3">Light/White Background, दोनों कान साफ दिखें, चश्मा/टोपी वर्जित।</td>
                  </tr>
                  <tr className="hover:bg-surface/40">
                    <td className="p-3 font-semibold text-foreground">Candidate Signature</td>
                    <td className="p-3 font-bold text-emerald-500">10 KB – 20 KB</td>
                    <td className="p-3">4.0 cm x 2.0 cm (140 x 60 px)</td>
                    <td className="p-3">सफेद कागज पर काले/नीले पेन से, Capital Letters में न करें।</td>
                  </tr>
                  <tr className="hover:bg-surface/40">
                    <td className="p-3 font-semibold text-foreground">Thumb / Certificates</td>
                    <td className="p-3 font-bold text-purple-500">50 KB – 100 KB (PDF)</td>
                    <td className="p-3">Standard A4 Scan (100–200 DPI)</td>
                    <td className="p-3">स्पष्ट और पठनीय स्कैन, कटिंग या ओवरराइटिंग न हो।</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Pro-Tip Box */}
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <AlertTriangle size={17} className="text-amber-500 shrink-0 mt-0.5" />
              <div>
                <strong>SSC Live Webcam Capture New Rule:</strong> SSC के नए पोर्टल पर अब गैलरी से पुरानी फोटो अपलोड करने के बजाय लाइव वेबकैम से सेल्फी फोटो ली जाती है। फोटो लेते समय सुनिश्चित करें कि आपके पीछे सादी दीवार हो, कमरे में पर्याप्त रोशनी हो और कैमरे की ओर सीधा देखें।
              </div>
            </div>
          </section>

          {/* Module 4: Fee Payment & Refund */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <CreditCard className="text-rose-500" size={20} />
              4. Payment Failure & Double Debit: बैंक से पैसे कटने पर क्या करें?
            </h3>
            <p className="text-sm text-foreground-soft">
              फॉर्म भरते समय जब सर्वर पर अधिक लोड होता है, तो अक्सर UPI या Net Banking के माध्यम से पैसे कट जाते हैं परंतु फॉर्म में "Fee Not Received / Pending" प्रदर्शित होता है।
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-surface-elevated rounded-xl border border-border space-y-2">
                <div className="font-bold text-foreground flex items-center gap-1.5 text-sm text-rose-500">
                  <AlertCircle size={15} /> क्या न करें (Avoid):
                </div>
                <p className="text-foreground-soft">
                  पैसे कटने के तुरंत बाद 10 मिनट के भीतर दूसरा भुगतान न करें। इससे आपका पैसा डबल कट जाएगा और रिफंड में 15–30 दिन का समय लग सकता है।
                </p>
              </div>

              <div className="p-4 bg-surface-elevated rounded-xl border border-border space-y-2">
                <div className="font-bold text-foreground flex items-center gap-1.5 text-sm text-emerald-500">
                  <CheckCircle2 size={15} /> सही कदम (24-Hour Rule):
                </div>
                <p className="text-foreground-soft">
                  कम से कम 24 घंटे प्रतीक्षा करें। पोर्टल पर जाकर <strong>"Double Verification of Payment"</strong> बटन पर क्लिक करें। 90% मामलों में बैंक रात 12 बजे तक ऑटो-रिकंसाइल करके स्टेटस "PAID" कर देता है।
                </p>
              </div>
            </div>
          </section>

          {/* Module 5: Correction Window & Final Printout */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <RotateCcw className="text-sky-500" size={20} />
              5. Correction Window और Final Confirmation Page की सुरक्षा
            </h3>
            <p className="text-sm text-foreground-soft">
              यदि फॉर्म सबमिट करते समय कोई गलती हो गई हो (जैसे परीक्षा केंद्र का चुनाव या रोल नंबर में त्रुटि), तो घबराने की आवश्यकता नहीं है:
            </p>
            <div className="bg-surface-elevated rounded-2xl p-5 border border-border text-xs space-y-2.5 text-foreground-soft">
              <p>
                <strong>Correction Window Timeline:</strong> अधिकांश आयोग रजिस्ट्रेशन विंडो बंद होने के 2 से 4 दिन बाद <strong>Form Correction Window</strong> खोलते हैं (जो सामान्यतः 2 से 5 दिन तक खुली रहती है)।
              </p>
              <p>
                <strong>Correction Charges:</strong> प्रथम संशोधन के लिए ₹200 और यदि दोबारा सुधार करना हो तो ₹500 तक का शुल्क लिया जा सकता है।
              </p>
              <p>
                <strong>Final Confirmation Page Download:</strong> फॉर्म सफलतापूर्वक सबमिट होने के बाद उसका <strong>Final Application Printout PDF</strong> अवश्य डाउनलोड करके अपने Google Drive या ईमेल पर सुरक्षित रखें। एडमिट कार्ड जारी होने पर रोल नंबर खोजने और Document Verification के समय यह सबसे महत्वपूर्ण दस्तावेज साबित होता है।
              </p>
            </div>
          </section>

          {/* Module 6: 7 Golden Rules */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Award className="text-primary" size={20} />
              6. Sarkari Candidates के 7 Golden Rules
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                'Last Date का इंतजार कभी न करें — अंतिम 3 दिनों में सर्वर अत्यधिक धीमा हो जाता है।',
                'Application Fee का ई-चालान या ट्रांजैक्शन रिसीप्ट हमेशा स्क्रीनशॉट लेकर रखें।',
                'फॉर्म में ईमेल आईडी और मोबाइल नंबर केवल वही डालें जो एक्टिव और रिचार्ज हो।',
                'Category Certificate (EWS/OBC-NCL) की वैधता Crucial Date से पहले की होनी चाहिए।',
                'Name और Date of Birth अक्षरशः 10वीं की अंकतालिका से मिलान करके ही सबमिट करें।',
                'पासवर्ड ऐसा बनाएं जो आपको याद रहे (जैसे Name@123) और उसे डायरी में नोट कर लें।',
                'Final Submit करने से पहले Preview पेज का प्रत्येक कॉलम 2 बार ध्यानपूर्वक जांचें।'
              ].map((rule, rIndex) => (
                <div key={rIndex} className="p-3 bg-surface-elevated rounded-xl border border-border flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-primary/15 text-primary font-bold flex items-center justify-center shrink-0 text-[10px]">
                    {rIndex + 1}
                  </span>
                  <span className="text-foreground-soft">{rule}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Module 7: Interactive FAQs */}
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
                    className="border border-border rounded-xl overflow-hidden bg-surface-elevated transition-all"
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
