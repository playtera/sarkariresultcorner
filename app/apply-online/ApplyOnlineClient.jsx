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
      let label = 'Apply Online / Candidate Portal';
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
      q: 'क्या 10th की Marksheet और ID Proof में नाम अलग होने पर Form Reject हो सकता है?',
      a: 'हाँ, यदि आपके 10th (Matriculation) Certificate और Photo ID Proof (जैसे Aadhaar Card, PAN Card या Voter ID) में नाम, पिता का नाम या जन्मतिथि की स्पेलिंग में अंतर है, तो Document Verification (DV) के समय उम्मीदवारी निरस्त की जा सकती है। सरकारी फॉर्म भरते समय हमेशा 10th Certificate के अनुसार ही सटीक विवरण दर्ज करें। यदि पहचान पत्र में गलती है, तो उसे समय रहते अपडेट कराएं या आयोग द्वारा मान्य वैकल्पिक ID का उपयोग करें।'
    },
    {
      q: 'Bank से पैसे कटने के बाद भी Portal पर Status "Pending" या "Incomplete" दिखे तो क्या करें?',
      a: 'यह सर्वर और बैंकिंग गेटवे के बीच सामान्य टाइम-लैग हो सकता है। बैंक से डेबिट होने के बाद पोर्टल पर स्टेटस अपडेट होने में कुछ समय लग सकता है। ऐसी स्थिति में तुरंत दोबारा पेमेंट करने के बजाय आयोग के पोर्टल पर उपलब्ध "Double Verification of Payment" या "Verify Transaction Status" विकल्प का उपयोग करें। यदि संबंधित भर्ती बोर्ड द्वारा निर्धारित समय सीमा के बाद भी स्टेटस अपडेट न हो, तो अपने बैंक स्टेटमेंट और Transaction Reference ID के साथ आधिकारिक हेल्पडेस्क से संपर्क करें।'
    },
    {
      q: 'One-Time Registration (OTR) क्या होता है और क्या यह सभी फॉर्म्स में जरूरी है?',
      a: 'One-Time Registration (OTR) एक केंद्रीकृत प्रोफाइल सुविधा है जो कुछ प्रमुख भर्ती आयोगों (जैसे SSC, UPSC, राज्य लोक सेवा आयोगों) द्वारा उपयोग की जाती है। यह सभी परीक्षाओं के लिए अनिवार्य नहीं है, बल्कि केवल उन आयोगों के लिए है जिन्होंने इसे लागू किया है। OTR में मूल व्यक्तिगत व शैक्षणिक विवरण एक बार दर्ज करने होते हैं। OTR भरने या उसमें संशोधन करने की प्रक्रिया और शर्तें संबंधित आयोग के आधिकारिक नियमों पर निर्भर करती हैं।'
    },
    {
      q: 'Photo और Signature का Size और Format कैसे निर्धारित करें?',
      a: 'फोटो और सिग्नेचर का सटीक साइज, पिक्सेल डाइमेंशन और फाइल फॉर्मेट (जैसे JPG/JPEG या लाइव वेबकैम कैप्चर) प्रत्येक भर्ती की आधिकारिक अधिसूचना (Notification) के अनुसार अलग-अलग हो सकता है। कुछ आयोग लाइव वेबकैम फोटो मांगते हैं जबकि कुछ 20–50 KB की स्कैन फोटो। सामान्य नियम यह है कि फोटो का बैकग्राउंड हल्का/सफेद हो, चेहरा व कान स्पष्ट दिखें और चश्मा/टोपी न हो। सिग्नेचर हमेशा सादे सफेद कागज पर स्पष्ट लिखावट में करें।'
    },
    {
      q: 'OBC-NCL, EWS या Category Certificate किस तारीख और वर्ष का मान्य माना जाता है?',
      a: 'आरक्षण प्रमाण पत्रों की वैधता अवधि और क्रूशियल डेट (Crucial Date) भर्ती अधिसूचना में स्पष्ट दी होती है। आमतौर पर केंद्र सरकार और राज्य सरकारों की भर्तियों के लिए फॉर्मेट, जारी करने वाले प्राधिकारी (Competent Authority), और वित्तीय वर्ष (Financial Year) के नियम अलग-अलग होते हैं। हमेशा फॉर्म भरने से पहले नोटिफिकेशन के आरक्षण क्लॉज में दी गई कटऑफ तारीख ध्यानपूर्वक जांचें।'
    },
    {
      q: 'क्या हर भर्ती में Form Submit होने के बाद Correction Window की सुविधा मिलती है?',
      a: 'नहीं, करेक्शन विंडो (Correction Facility) सभी भर्तियों में उपलब्ध नहीं होती। कुछ आयोग फॉर्म सबमिशन के बाद सीमित दिनों के लिए संशोधन का अवसर देते हैं (जिसमें कुछ फील्ड्स लॉक रहते हैं और निर्धारित शुल्क लग सकता है), जबकि कई आयोगों में अंतिम सबमिशन के बाद किसी भी बदलाव की अनुमति नहीं होती। इसलिए फॉर्म को फाइनल सबमिट करने से पहले प्रिव्यू पेज को अच्छी तरह चेक करना सबसे सुरक्षित तरीका है।'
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
                    {activePost.startDate || activePost.applicationBegin || activePost.date || 'Available Now'}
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
                    {displayTotalVacancies}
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
              Sarkari Result Apply Online: Direct Official Links & Master Application Guide
            </h1>
            <p className="text-sm md:text-base text-foreground-soft max-w-2xl mx-auto mb-6 leading-relaxed">
              नवीनतम सरकारी नौकरी, एडमिट कार्ड एवं रिजल्ट्स के सीधे ऑफिशियल लिंक्स, OTR रजिस्ट्रेशन, पात्रता जांच एवं ऑनलाइन फॉर्म भरने की विस्तृत मार्गदर्शिका।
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
        {/* SECTION 2: COMPREHENSIVE EVERGREEN MASTER CANDIDATE GUIDE (12 MODULES)    */}
        {/* ========================================================================= */}
        <article className="bg-card border border-border rounded-3xl p-6 md:p-10 shadow-sm space-y-10 text-foreground leading-relaxed mt-4">

          {/* Master Section Header */}
          <div className="border-b border-border pb-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-2">
              <BookOpen size={16} /> Sarkari Online Form Master Handbook & Rules
            </div>
            <h2 className="text-xl md:text-3xl font-black text-foreground">
              Sarkari Form Online कैसे भरें? Step-by-Step Complete Guide & Rules
            </h2>
            <p className="text-xs md:text-sm text-foreground-soft mt-2 leading-relaxed">
              लाखों छात्र हर साल केवल छोटी-छोटी तकनीकी असावधानियों—जैसे गलत जन्मतिथि, अस्पष्ट फोटो, अधूरी फीस या गलत श्रेणी के चयन—के कारण भर्ती प्रक्रिया से बाहर हो जाते हैं। यह विस्तृत मार्गदर्शिका (Handbook) आपको आधिकारिक अधिसूचना जांचने से लेकर फॉर्म भरने, मोबाइल से आवेदन करने, और परीक्षा दिवस तक की हर प्रक्रिया को सुरक्षित व सही तरीके से पूरा करने में सहायता करेगी।
            </p>
          </div>

          {/* TOP ADVISORY ALERT */}
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-start gap-3 text-xs text-foreground leading-relaxed">
            <Info size={18} className="text-primary shrink-0 mt-0.5" />
            <div>
              <strong>महत्वपूर्ण परामर्श:</strong> प्रत्येक भर्ती आयोग (जैसे SSC, UPSC, Railway/RRB, State PSC, Police Recruitment Boards) के नियम, पात्रता मानदंड, पोर्टल इंटरफेस और तिथियां अलग-अलग होते हैं। किसी भी पद हेतु ऑनलाइन आवेदन करने से पूर्व संबंधित विभाग की आधिकारिक विज्ञप्ति (Official Notification) को पूर्णतः अवश्य पढ़ें।
            </div>
          </div>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 1: Official Notification कैसे Check करें? */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <FileText className="text-primary" size={20} />
              1. Official Notification कैसे Check करें? (आवेदन से पहले 6 महत्वपूर्ण बिंदु)
            </h3>
            <p className="text-sm text-foreground-soft">
              जब भी आप किसी नई भर्ती के लिए <strong>Sarkari Result Form Apply</strong> करने का निर्णय लेते हैं, तो सबसे पहला और अनिवार्य कदम होता है आयोग द्वारा जारी मूल विज्ञापन (Detailed Notification PDF) को डाउनलोड करके ध्यानपूर्वक पढ़ना।
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> पद संख्या एवं आरक्षण विवरण:
                </div>
                <p className="text-foreground-soft">कुल रिक्तियां कितनी हैं और आपकी श्रेणी (UR, EWS, OBC, SC, ST, PwBD) में कितनी सीटें आरक्षित हैं, यह स्पष्ट देखें।</p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> आवेदन एवं शुल्क की अंतिम तिथि:
                </div>
                <p className="text-foreground-soft">रजिस्ट्रेशन शुरू होने, फॉर्म सबमिशन, और ऑनलाइन फीस भुगतान की अंतिम तिथि व समय (Time-Cutoff) नोट करें।</p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> न्यूनतम व अधिकतम आयु सीमा:
                </div>
                <p className="text-foreground-soft">आयु गणना की निर्णायक तिथि (Crucial Date) और श्रेणीवार अधिकतम आयु छूट (Age Relaxation) की शर्तें पढ़ें।</p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" /> परीक्षा पैटर्न एवं पाठ्यक्रम:
                </div>
                <p className="text-foreground-soft">Tier-1, Tier-2, नेगेटिव मार्किंग (Negative Marking), स्किल टेस्ट और फिजिकल स्टैंडर्ड्स (PST/PET) के नियम समझें।</p>
              </div>
            </div>

            {/* Warning Box: Fake Websites */}
            <div className="p-4 bg-danger/10 border border-danger/25 rounded-2xl text-xs text-foreground flex items-start gap-3">
              <ShieldAlert size={18} className="text-danger shrink-0 mt-0.5" />
              <div>
                <strong className="text-danger">फर्जी वेबसाइटों एवं धोखाधड़ी से सावधान:</strong> केवल आधिकारिक सरकारी डोमेन (जैसे <code className="font-mono bg-danger/10 px-1 py-0.5 rounded text-danger">.gov.in</code> या <code className="font-mono bg-danger/10 px-1 py-0.5 rounded text-danger">.nic.in</code>) अथवा अधिकृत भर्ती बोर्ड के आधिकारिक पोर्टल से ही आवेदन करें। किसी भी थर्ड-पार्टी अनवेरिफाइड लिंक पर व्यक्तिगत विवरण या पेमेंट कार्ड डिटेल्स दर्ज न करें।
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 2: Eligibility Check — Form भरने से पहले */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <UserCheck className="text-emerald-500" size={20} />
              2. Eligibility Check — Form भरने से पहले अपनी पात्रता कैसे सुनिश्चित करें?
            </h3>
            <p className="text-sm text-foreground-soft">
              फॉर्म भरने में लगने वाला समय और आवेदन शुल्क व्यर्थ न जाए, इसके लिए अपनी शैक्षणिक योग्यता और पात्रता की विस्तृत जांच आवश्यक है:
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">A</span>
                  आयु सीमा की गणना (Age Calculation on Crucial Date)
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  प्रत्येक अधिसूचना में एक निश्चित कट-ऑफ तिथि दी जाती है (उदाहरणार्थ: 1 जनवरी या 1 अगस्त)। आपकी आयु उसी विशिष्ट तिथि को आधार मानकर गिनी जाती है। यदि विज्ञापन में स्पष्ट रूप से "Born between DD-MM-YYYY to DD-MM-YYYY" दिया हो, तो अपनी जन्मतिथि का अक्षरशः मिलान करें।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">B</span>
                  शैक्षणिक योग्यता एवं रिजल्ट की स्थिति (Passing Date vs Appearing)
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  अधिकांश सरकारी पदों में आवेदन की अंतिम तिथि (Last Date) तक डिग्री, डिप्लोमा या 10वीं/12वीं का अंतिम परिणाम घोषित होना अनिवार्य होता है। यदि विज्ञापन में अंतिम वर्ष के छात्रों (Appearing Candidates) को स्पष्ट छूट नहीं दी गई है, तो अपूर्ण परिणाम वाले अभ्यर्थी सामान्यतः पात्र नहीं माने जाते।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">C</span>
                  आरक्षण, मूल निवास (Domicile) एवं जाति प्रमाण पत्र
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  राज्य स्तरीय भर्तियों में आरक्षित श्रेणी (OBC/SC/ST/EWS/महिला) का लाभ सामान्यतः केवल उसी राज्य के मूल निवासियों को मिलता है; अन्य राज्यों के अभ्यर्थी सामान्य (General/Unreserved) श्रेणी में आते हैं। वहीं केंद्रीय भर्तियों (जैसे SSC/UPSC) में केंद्र सरकार की केंद्रीय सूची (Central OBC/EWS List) के अनुसार सक्षम अधिकारी द्वारा जारी प्रमाण पत्र होना आवश्यक है।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">D</span>
                  विशिष्ट पदों की अतिरिक्त शर्तें (Skill / Physical / Medical)
                </h4>
                <p className="text-foreground-soft leading-relaxed">
                  कुछ पदों जैसे पुलिस या पैरामिलिट्री में न्यूनतम लम्बाई (Height) व सीना (Chest) माप, स्टेनो पदों पर टाइपिंग/शॉर्टहैंड स्पीड, अथवा तकनीकी पदों पर विशिष्ट कंप्यूटर प्रमाण पत्र (जैसे CCC, O-Level या ITI/Diploma) होना अनिवार्य होता है।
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
              चाहे आप <strong>SSC Form</strong>, <strong>Railway Form</strong>, या किसी भी राज्य का <strong>Government Job Form</strong> भर रहे हों, ऑनलाइन आवेदन की मानक प्रक्रिया 10 मुख्य चरणों में संपन्न होती है:
            </p>

            <div className="space-y-2.5 text-xs">
              {[
                {
                  step: '01',
                  title: 'नया पंजीकरण / OTR (New Registration)',
                  desc: 'यदि आप पोर्टल पर पहली बार आ रहे हैं, तो बुनियादी जानकारी (नाम, मोबाइल, ईमेल, आधार संख्या) दर्ज कर पंजीकरण करें। कुछ आयोग OTR (One-Time Registration) प्रणाली का उपयोग करते हैं, जहाँ एक स्थायी प्रोफाइल बनाई जाती है।'
                },
                {
                  step: '02',
                  title: 'लॉगिन एवं पद का चयन (Login & Post Selection)',
                  desc: 'रजिस्ट्रेशन नंबर / यूजर आईडी और पासवर्ड के जरिए लॉगिन करें। डैशबोर्ड पर सक्रिय विज्ञापनों में से अपने इच्छित पद के आगे दिए गए "Apply" बटन पर क्लिक करें।'
                },
                {
                  step: '03',
                  title: 'व्यक्तिगत विवरण (Personal Details Verification)',
                  desc: 'अपना नाम, पिता का नाम, माता का नाम, लिंग, राष्ट्रीयता और श्रेणी की जांच करें। नाम की स्पेलिंग अक्षरशः 10वीं की मार्कशीट के समान होनी चाहिए।'
                },
                {
                  step: '04',
                  title: 'शैक्षणिक योग्यता प्रविष्टि (Educational Details)',
                  desc: '10वीं, 12वीं, ग्रेजुएशन आदि के बोर्ड का नाम, उत्तीर्ण वर्ष (Passing Year), रोल नंबर, कुल अंक और प्रतिशत/CGPA सावधानीपूर्वक भरें।'
                },
                {
                  step: '05',
                  title: 'पत्राचार एवं स्थायी पता (Address Details)',
                  desc: 'राज्य, जिला, पिनकोड और पते की सही प्रविष्टि करें। यदि स्थायी पता और वर्तमान पता एक ही है, तो "Same as Permanent Address" चेकबॉक्स चुनें।'
                },
                {
                  step: '06',
                  title: 'परीक्षा केंद्र का चयन (Exam Centre Preference)',
                  desc: 'आमतौर पर 3 से 5 परीक्षा शहरों की वरीयता (Priority) मांगी जाती है। निकटतम और सुविधाजनक शहरों का चयन करें ताकि यात्रा में असुविधा न हो।'
                },
                {
                  step: '07',
                  title: 'फोटो एवं हस्ताक्षर अपलोड (Photo & Signature Upload)',
                  desc: 'विज्ञप्ति में निर्धारित नियमों के अनुसार स्वच्छ, स्पष्ट फोटो व हस्ताक्षर अपलोड करें। कुछ नए पोर्टल्स पर लाइव वेबकैम से तत्काल फोटो कैप्चर करने की व्यवस्था भी होती है।'
                },
                {
                  step: '08',
                  title: 'पूर्वावलोकन एवं त्रुटि सुधार (Application Preview & Cross-Check)',
                  desc: 'सबमिट करने से पहले पूरा फॉर्म स्क्रीन पर दिखता है। प्रत्येक कॉलम को 2 बार पढ़ें—नाम, जन्मतिथि, विषय, और श्रेणी को विशेष रूप से जांचें।'
                },
                {
                  step: '09',
                  title: 'परीक्षा शुल्क का भुगतान (Fee Payment)',
                  desc: 'यदि आपकी श्रेणी के लिए शुल्क लागू है, तो नेट बैंकिंग, यूपीआई (UPI), या डेबिट कार्ड से सुरक्षित भुगतान करें।'
                },
                {
                  step: '10',
                  title: 'अंतिम सबमिशन एवं रसीद डाउनलोड (Final Submission & Printout)',
                  desc: 'सफलतापूर्वक सबमिट होने के बाद फाइनल एप्लीकेशन फॉर्म और पेमेंट रसीद का PDF तुरंत डाउनलोड करें और भविष्य के लिए सुरक्षित रखें।'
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
              4. Mobile से Form कैसे भरें? (Smartphone Application Essential Tips)
            </h3>
            <p className="text-sm text-foreground-soft">
              यदि आपके पास लैपटॉप या साइबर कैफे की सुविधा नहीं है, तो आप अपने स्मार्टफोन से भी बिना किसी त्रुटि के सरकारी फॉर्म भर सकते हैं:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 1. Desktop Site मोड चालू करें:
                </div>
                <p className="text-foreground-soft">
                  अपने मोबाइल ब्राउज़र (Google Chrome / Firefox) के टॉप-राइट 3-डॉट्स पर क्लिक करके <strong>"Desktop site"</strong> चेकबॉक्स को इनेबल करें। इससे पूरा फॉर्म कंप्यूटर स्क्रीन की तरह दिखेगा और कोई बटन या ड्रॉपडाउन छिपेगा नहीं।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 2. सीधे कैमरे से तिरछी फोटो न लें:
                </div>
                <p className="text-foreground-soft">
                  हस्ताक्षर या मार्कशीट की सीधे कैमरे से तिरछी या परछाई (Shadow) वाली फोटो न खींचें। किसी भी विश्वसनीय स्कैनर ऐप का उपयोग करके सीधा 90-डिग्री स्कैन करें।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 3. Pop-up Blocker को बंद रखें:
                </div>
                <p className="text-foreground-soft">
                  मोबाइल सेटिंग्स में जाकर <strong>"Pop-ups and redirects"</strong> को Allow करें, अन्यथा पेमेंट गेटवे या बैंक OTP पेज लोड होने में रुकावट आ सकती है।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-sky-500" /> 4. बैकग्राउंड में भारी ऐप्स बंद रखें:
                </div>
                <p className="text-foreground-soft">
                  सरकारी सर्वर हैवी स्क्रिप्ट्स पर चलते हैं। मोबाइल में रैम कम होने पर पेज रीलोड हो सकता है, इसलिए फॉर्म भरते समय अन्य सभी ऐप्स और अनावश्यक टैब्स बंद कर दें।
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
              फोटो और सिग्नेचर सरकारी फॉर्म्स में निरस्तीकरण (Form Rejection) का सबसे बड़ा कारण होते हैं।
            </p>

            {/* Crucial Nuance Note */}
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
              <strong>नोट (विज्ञप्ति-विशिष्ट नियम):</strong> फोटो और सिग्नेचर का सटीक साइज, डाइमेंशन, फॉर्मेट (JPG/JPEG) और लाइव-कैमरा आवश्यकताएं प्रत्येक भर्ती बोर्ड के अनुसार भिन्न हो सकती हैं। उदाहरण के लिए, SSC के नए पोर्टल पर लाइव वेबकैम सेल्फी अनिवार्य है, जबकि अन्य आयोग पूर्व-स्कैन की हुई पासपोर्ट साइज फोटो मांगते हैं। अतः हमेशा संबंधित भर्ती की ऑफिशियल नोटिफिकेशन का क्लॉज अवश्य देखें।
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-foreground flex items-center gap-1.5 text-sm">
                  <Eye size={16} className="text-primary" /> पासपोर्ट फोटो के सामान्य नियम:
                </div>
                <ul className="space-y-1.5 text-foreground-soft list-disc list-inside">
                  <li>बैकग्राउंड हमेशा हल्का या सफेद (Light/White) रखें।</li>
                  <li>दोनों कान, आँखें और चेहरा 80% फ्रेम में स्पष्ट दिखना चाहिए।</li>
                  <li>टोपी (Cap), डार्क चश्मा (Goggles/Sunglasses) या मास्क पूर्णतः वर्जित है।</li>
                  <li>फोटो 3 माह से अधिक पुरानी नहीं होनी चाहिए।</li>
                  <li>धुंधली (Blurry) या उल्टी (Inverted) फोटो अपलोड न करें।</li>
                </ul>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-foreground flex items-center gap-1.5 text-sm">
                  <FileText size={16} className="text-emerald-500" /> हस्ताक्षर (Signature) के अनिवार्य नियम:
                </div>
                <ul className="space-y-1.5 text-foreground-soft list-disc list-inside">
                  <li>सादे सफेद बिना लाइन वाले कागज पर ही हस्ताक्षर करें।</li>
                  <li>केवल नीले या काले बॉलपॉइंट पेन का ही उपयोग करें।</li>
                  <li>हस्ताक्षर केवल कैपिटल अक्षरों (All Capital Letters) में मान्य नहीं होता; रनिंग हैंडराइटिंग में करें।</li>
                  <li>सिग्नेचर बॉक्स के अंदर ही क्रॉप करें, अतिरिक्त खाली जगह न छोड़ें।</li>
                  <li>क्रॉप करते समय फोन की परछाई कागज पर न आने दें।</li>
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
              6. Payment Problems & Resolution: बैंक से पैसे कटने पर क्या करें?
            </h3>
            <p className="text-sm text-foreground-soft">
              ऑनलाइन फीस भरते समय सर्वर लोड या पेमेंट गेटवे टाइमआउट के कारण पैसे कटने के बाद भी फॉर्म पर "Fee Pending" दिखना एक आम समस्या है:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-rose-500 flex items-center gap-1.5 text-sm">
                  <AlertCircle size={16} /> क्या बिल्कुल न करें (Avoid Immediate Panic):
                </div>
                <p className="text-foreground-soft leading-relaxed">
                  बैंक से पैसे कटने के 5 या 10 मिनट के भीतर तुरंत दोबारा भुगतान न करें। इससे आपकी फीस दोहरी (Duplicate Debit) कट सकती है और बाद में रिफंड के लिए लंबा इंतजार करना पड़ सकता है।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-2xl border border-border space-y-2">
                <div className="font-bold text-emerald-500 flex items-center gap-1.5 text-sm">
                  <CheckCircle2 size={16} /> सही और सुरक्षित प्रक्रिया:
                </div>
                <p className="text-foreground-soft leading-relaxed">
                  संबंधित आयोग के पोर्टल पर उपलब्ध <strong>"Double Verification of Payment"</strong> या <strong>"Check Payment Status"</strong> लिंक पर क्लिक करें। बैंकिंग सर्वर और रिक्रूटमेंट पोर्टल के बीच लेन-देन का मिलान होने में कुछ समय लग सकता है।
                </p>
              </div>
            </div>

            <div className="p-4 bg-card-light rounded-2xl border border-border text-xs space-y-2 text-foreground-soft">
              <div className="font-bold text-foreground text-xs flex items-center gap-1.5">
                <RotateCcw size={14} className="text-primary" /> यदि फीस का स्टेटस फिर भी अपडेट न हो तो:
              </div>
              <p>
                यदि आयोग द्वारा निर्धारित बैंकिंग समय सीमा के बाद भी स्टेटस "Success" न हो और बैंक खाते में भी पैसा वापस न आए, तो पोर्टल पर दिए गए <strong>Payment Grievance Desk</strong> पर अपने बैंक स्टेटमेंट, Transaction Reference Number (UTR), और पंजीकरण संख्या के साथ ईमेल भेजें।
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
              फॉर्म सबमिट हो जाना ही पर्याप्त नहीं है; भविष्य की सुरक्षा के लिए निम्नलिखित रिकॉर्ड सुरक्षित रखना अनिवार्य है:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Registration ID व Password:</strong> इसे अपनी निजी डायरी या सुरक्षित पासवर्ड मैनेजर में नोट करें।</span>
              </div>
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Final Submitted Application PDF:</strong> फॉर्म का पूरा प्रिंटआउट डाउनलोड कर Google Drive / Email पर सेव करें।</span>
              </div>
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Fee Payment Receipt:</strong> ट्रांजेक्शन आईडी युक्त रसीद का स्क्रीनशॉट या PDF अवश्य रखें।</span>
              </div>
              <div className="p-3.5 bg-card-light rounded-xl border border-border flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>Important Dates Calendar:</strong> एडमिट कार्ड जारी होने की अनुमानित तारीख और परीक्षा माह का रिमाइंडर लगाएं।</span>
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
              यदि फॉर्म सबमिट करते समय कोई चूक हो जाए, तो सुधार के संदर्भ में आयोगों के नियम निम्नलिखित हैं:
            </p>

            <div className="bg-card-light rounded-2xl p-5 border border-border text-xs space-y-3 text-foreground-soft leading-relaxed">
              <div className="font-bold text-foreground text-sm flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                संशोधन सभी भर्तियों में उपलब्ध नहीं होता:
              </div>
              <p>
                यह ध्यान रखना अत्यंत आवश्यक है कि <strong>Correction Facility प्रत्येक आयोग या भर्ती में उपलब्ध नहीं होती</strong>। कुछ आयोग आवेदन की अंतिम तिथि के बाद 2 से 5 दिनों के लिए <em>Edit / Correction Window</em> खोलते हैं, जबकि कई राज्य बोर्डों व आयोगों में एक बार सबमिट होने के बाद किसी भी प्रकार के संशोधन की अनुमति बिल्कुल नहीं होती।
              </p>
              <p>
                <strong>संशोधन शुल्क एवं लॉक फील्ड्स:</strong> जहाँ करेक्शन की अनुमति होती है, वहाँ आयोग के नियमानुसार नाम, जन्मतिथि या मोबाइल नंबर जैसे मुख्य विवरण लॉक हो सकते हैं और अन्य विवरणों में सुधार हेतु निर्धारित संशोधन शुल्क (Correction Charge) देना पड़ सकता है।
              </p>
            </div>
          </section>

          {/* ------------------------------------------------------------------------- */}
          {/* SECTION 9: Admit Card से लेकर Exam Day तक */}
          {/* ------------------------------------------------------------------------- */}
          <section className="space-y-4">
            <h3 className="text-lg md:text-xl font-bold flex items-center gap-2 text-foreground">
              <Award className="text-primary" size={20} />
              9. Admit Card से लेकर Exam Day तक: परीक्षा केंद्र पर क्या ले जाएं?
            </h3>
            <p className="text-sm text-foreground-soft">
              लिखित परीक्षा से पूर्व परीक्षा केंद्र की तैयारी में इन निर्देशों की अनदेखी आपको परीक्षा से वंचित कर सकती है:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-500" /> 1. Original Photo ID Proof:
                </div>
                <p className="text-foreground-soft">
                  Aadhaar Card, PAN Card, Voter ID, या Passport का मूल (Original) प्रतिरूप। ID में नाम और जन्मतिथि एडमिट कार्ड से अक्षरशः मेल खानी चाहिए।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-500" /> 2. अतिरिक्त पासपोर्ट फोटो:
                </div>
                <p className="text-foreground-soft">
                  कम से कम 2 वही पासपोर्ट साइज फोटोग्राफ जो फॉर्म भरते समय अपलोड की गई थी। यह अटेंडेंस शीट और बायोमेट्रिक वेरिफिकेशन में काम आती है।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <Clock size={15} className="text-amber-500" /> 3. Reporting Time & Gate Closure:
                </div>
                <p className="text-foreground-soft">
                  गेट बंद होने के निर्धारित समय से कम से कम 45 मिनट पहले केंद्र पर पहुंचें। परीक्षा गेट बंद होने के बाद 1 मिनट का भी विलंब स्वीकार नहीं होता।
                </p>
              </div>

              <div className="p-4 bg-card-light rounded-xl border border-border space-y-1.5">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <AlertCircle size={15} className="text-rose-500" /> 4. वर्जित वस्तुएं (Prohibited Items):
                </div>
                <p className="text-foreground-soft">
                  स्मार्टवॉच, ब्लूटूथ, मोबाइल फोन, कैलकुलेटर, बेल्ट, मेटैलिक आभूषण, और किसी भी प्रकार के कागज परीक्षा कक्ष में ले जाना सख्त मना है।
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
              10. Common Mistakes: 8 सामान्य गलतियां जिनसे हर हाल में बचें
            </h3>
            <p className="text-sm text-foreground-soft">
              सरकारी नौकरी का फॉर्म भरते समय छात्र अक्सर निम्नलिखित गलतियां कर बैठते हैं:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                { title: 'गलत जन्मतिथि (Wrong DOB)', text: '10वीं सर्टिफिकेट की जगह आधार या अंदाजे से जन्मतिथि भर देना।' },
                { title: 'गलत श्रेणी (Wrong Category)', text: 'सेंट्रल/स्टेट लिस्ट का फर्क समझे बिना गलत आरक्षित वर्ग चुनना।' },
                { title: 'अधूरे शैक्षणिक अंक', text: 'CGPA को प्रतिशत में बदलते समय गलत फॉर्मूला लगाना।' },
                { title: 'असुविधाजनक परीक्षा केंद्र', text: 'जल्दबाजी में दूरस्थ परीक्षा शहरों को पहली वरीयता पर चुन लेना।' },
                { title: 'धुंधली या उल्टी फोटो', text: 'कैमरे की छाया वाली या बिना निर्धारित बैकग्राउंड की फोटो अपलोड करना।' },
                { title: 'अस्थायी मोबाइल या ईमेल', text: 'किसी अन्य व्यक्ति या साइबर कैफे वाले का ईमेल आईडी फॉर्म में दर्ज करना।' },
                { title: 'अंतिम समय का इंतजार', text: 'Last Date के अंतिम 3 दिनों में फॉर्म भरना जब सर्वर अत्यधिक धीमा हो जाता है।' },
                { title: 'घबराहट में डबल पेमेंट', text: 'पेमेंट पेंडिंग दिखते ही बिना बैंक स्टेटमेंट जांचे बार-बार फीस जमा करना।' }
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
              SarkariResultCorner.com केवल छात्रों की सुविधा हेतु आधिकारिक पोर्टल्स के सत्यापित लिंक्स और सामान्य मार्गदर्शन प्रदान करता है। किसी भी विवाद या विसंगति की स्थिति में संबंधित भर्ती बोर्ड का मूल विज्ञापन और आधिकारिक निर्णय ही अंतिम व सर्वमान्य होगा।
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
